import { Router, type IRouter } from "express";
import {
  GetSteamAuthUrlResponse,
  SteamAuthCallbackResponse,
  GetSteamProfileResponse,
  VerifySteamAccountBody,
  VerifySteamAccountResponse,
  GetVerifiedAccountsResponse,
} from "@workspace/api-zod";
import { db, steamVerificationsTable } from "@workspace/db";

const router: IRouter = Router();

const STEAM_OPENID_URL = "https://steamcommunity.com/openid/login";

function getSteamReturnUrl(req: { headers: { host?: string; "x-forwarded-proto"?: string } }): string {
  const host = process.env.REPLIT_DEV_DOMAIN
    ? `https://${process.env.REPLIT_DEV_DOMAIN}`
    : `https://${req.headers.host}`;
  // Return to the frontend root — the React app detects openid params and calls /api/steam/auth/callback itself
  return `${host}/`;
}

function buildSteamOpenIdParams(returnTo: string): URLSearchParams {
  return new URLSearchParams({
    "openid.ns": "http://specs.openid.net/auth/2.0",
    "openid.mode": "checkid_setup",
    "openid.return_to": returnTo,
    "openid.realm": new URL(returnTo).origin,
    "openid.identity": "http://specs.openid.net/auth/2.0/identifier_select",
    "openid.claimed_id": "http://specs.openid.net/auth/2.0/identifier_select",
  });
}

router.get("/auth/url", (req, res) => {
  const returnTo = getSteamReturnUrl(req);
  const params = buildSteamOpenIdParams(returnTo);
  const url = `${STEAM_OPENID_URL}?${params.toString()}`;
  const data = GetSteamAuthUrlResponse.parse({ url });
  res.json(data);
});

async function verifySteamOpenId(query: Record<string, string>): Promise<string | null> {
  const verifyParams = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    verifyParams.set(key, value);
  }
  verifyParams.set("openid.mode", "check_authentication");

  const response = await fetch(STEAM_OPENID_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: verifyParams.toString(),
  });

  const text = await response.text();
  if (!text.includes("is_valid:true")) return null;

  const claimedId = query["openid.claimed_id"] || "";
  const match = claimedId.match(/\/(\d{17})$/);
  return match ? match[1] : null;
}

async function fetchSteamProfile(steamId: string) {
  const apiKey = process.env.STEAM_API_KEY;
  if (!apiKey) {
    throw new Error("STEAM_API_KEY is not configured");
  }

  const url = `https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v0002/?key=${apiKey}&steamids=${steamId}`;
  const response = await fetch(url);
  const data = await response.json() as {
    response: {
      players: Array<{
        steamid: string;
        personaname: string;
        profileurl: string;
        avatarfull: string;
        avatarmedium: string;
        realname?: string;
        loccountrycode?: string;
        locstatecode?: string;
        personastate: number;
        timecreated?: number;
        lastlogoff?: number;
        gameextrainfo?: string;
      }>
    }
  };

  const players = data.response?.players;
  if (!players || players.length === 0) return null;

  const player = players[0];
  return {
    steamId: player.steamid,
    personaName: player.personaname,
    profileUrl: player.profileurl,
    avatarFull: player.avatarfull,
    avatarMedium: player.avatarmedium,
    realName: player.realname,
    countryCode: player.loccountrycode,
    stateCode: player.locstatecode,
    personaState: player.personastate,
    timecreated: player.timecreated,
    lastlogoff: player.lastlogoff,
    gameExtraInfo: player.gameextrainfo,
    loccountrycode: player.loccountrycode,
  };
}

function flattenQuery(obj: Record<string, unknown>, prefix = ""): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (typeof value === "object" && value !== null && !Array.isArray(value)) {
      Object.assign(result, flattenQuery(value as Record<string, unknown>, fullKey));
    } else if (typeof value === "string") {
      result[fullKey] = value;
    }
  }
  return result;
}

router.get("/auth/callback", async (req, res) => {
  try {
    // Express with qs parses "openid.claimed_id" as nested { openid: { claimed_id } }
    // We flatten it back to "openid.claimed_id" format for Steam verification
    const query = flattenQuery(req.query as Record<string, unknown>);
    const steamId = await verifySteamOpenId(query);

    if (!steamId) {
      res.status(400).json({ error: "Steam authentication failed" });
      return;
    }

    const profile = await fetchSteamProfile(steamId);
    if (!profile) {
      res.status(400).json({ error: "Could not fetch Steam profile" });
      return;
    }

    const data = SteamAuthCallbackResponse.parse(profile);
    res.json(data);
  } catch (err) {
    req.log.error({ err }, "Steam auth callback error");
    res.status(400).json({ error: err instanceof Error ? err.message : "Authentication failed" });
  }
});

router.get("/profile/:steamId", async (req, res) => {
  try {
    const { steamId } = req.params;
    const profile = await fetchSteamProfile(steamId);

    if (!profile) {
      res.status(404).json({ error: "Steam profile not found" });
      return;
    }

    const data = GetSteamProfileResponse.parse(profile);
    res.json(data);
  } catch (err) {
    req.log.error({ err }, "Steam profile fetch error");
    res.status(400).json({ error: err instanceof Error ? err.message : "Failed to fetch profile" });
  }
});

router.post("/verify", async (req, res) => {
  try {
    const body = VerifySteamAccountBody.parse(req.body);
    const profile = await fetchSteamProfile(body.steamId);

    if (!profile) {
      res.status(400).json({ error: "Steam profile not found" });
      return;
    }

    const [verification] = await db
      .insert(steamVerificationsTable)
      .values({
        steamId: profile.steamId,
        personaName: profile.personaName,
        avatarFull: profile.avatarFull,
        profileUrl: profile.profileUrl,
      })
      .onConflictDoUpdate({
        target: steamVerificationsTable.steamId,
        set: {
          personaName: profile.personaName,
          avatarFull: profile.avatarFull,
          profileUrl: profile.profileUrl,
        },
      })
      .returning();

    const data = VerifySteamAccountResponse.parse({
      id: verification.id,
      steamId: verification.steamId,
      personaName: verification.personaName,
      avatarFull: verification.avatarFull,
      profileUrl: verification.profileUrl,
      verifiedAt: verification.verifiedAt.toISOString(),
    });
    res.json(data);
  } catch (err) {
    req.log.error({ err }, "Steam verification error");
    res.status(400).json({ error: err instanceof Error ? err.message : "Verification failed" });
  }
});

router.get("/verified", async (req, res) => {
  try {
    const verifications = await db.select().from(steamVerificationsTable);
    const data = GetVerifiedAccountsResponse.parse(
      verifications.map((v) => ({
        id: v.id,
        steamId: v.steamId,
        personaName: v.personaName,
        avatarFull: v.avatarFull,
        profileUrl: v.profileUrl,
        verifiedAt: v.verifiedAt.toISOString(),
      }))
    );
    res.json(data);
  } catch (err) {
    req.log.error({ err }, "Get verified accounts error");
    res.status(400).json({ error: "Failed to fetch verified accounts" });
  }
});

export default router;
