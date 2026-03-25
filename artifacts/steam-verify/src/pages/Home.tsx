import { useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { LogIn, ShieldAlert, CheckCircle2, ArrowRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { 
  getSteamAuthUrl, 
  useSteamAuthCallback 
} from "@workspace/api-client-react";

function parseSteamId(input: string): string | null {
  const trimmed = input.trim();
  // Raw 17-digit Steam ID
  if (/^\d{17}$/.test(trimmed)) return trimmed;
  // Profile URL: steamcommunity.com/profiles/STEAMID64
  const profileMatch = trimmed.match(/steamcommunity\.com\/profiles\/(\d{17})/);
  if (profileMatch) return profileMatch[1];
  return null;
}

export default function Home() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [manualInput, setManualInput] = useState("");
  const [manualError, setManualError] = useState("");

  // Extract OpenID params from URL if returning from Steam
  const search = window.location.search;
  const openIdParams = useMemo(() => {
    const p = new URLSearchParams(search);
    const obj: any = {};
    let hasParams = false;
    p.forEach((v, k) => { 
      if (k.startsWith('openid.')) {
        obj[k] = v; 
        hasParams = true;
      }
    });
    return hasParams ? obj : undefined;
  }, [search]);

  const { data: profile, isLoading: isCallbackLoading, error } = useSteamAuthCallback(
    openIdParams, 
    { query: { enabled: !!openIdParams, retry: false } }
  );

  useEffect(() => {
    if (profile) {
      toast({
        title: "Authentication Successful",
        description: `Welcome back, ${profile.personaName}!`,
      });
      window.history.replaceState({}, document.title, window.location.pathname);
      setLocation(`/profile/${profile.steamId}`);
    } else if (error) {
      toast({
        title: "Authentication Failed",
        description: error.message || "Could not verify Steam login.",
        variant: "destructive",
      });
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, [profile, error, setLocation, toast]);

  const handleLogin = async () => {
    try {
      setIsRedirecting(true);
      const { url } = await getSteamAuthUrl();
      window.location.href = url;
    } catch (err) {
      setIsRedirecting(false);
      toast({
        title: "Connection Error",
        description: "Failed to connect to Steam auth servers.",
        variant: "destructive",
      });
    }
  };

  const handleManualVerify = () => {
    setManualError("");
    const steamId = parseSteamId(manualInput);
    if (!steamId) {
      setManualError("Enter a valid 17-digit Steam ID or profile URL.");
      return;
    }
    setLocation(`/profile/${steamId}`);
  };

  if (openIdParams || isCallbackLoading) {
    return <LoadingSpinner text="Verifying Steam credentials..." />;
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center">
      <div className="w-full max-w-4xl grid md:grid-cols-2 gap-12 items-center">
        
        <motion.div 
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="flex flex-col gap-6 text-center md:text-left"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 w-fit mx-auto md:mx-0 text-sm font-semibold">
            <CheckCircle2 className="w-4 h-4" />
            Official Integration
          </div>
          
          <h1 className="text-5xl sm:text-6xl lg:text-7xl">
            Secure Your <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-400">Identity.</span>
          </h1>
          
          <p className="text-lg text-muted-foreground leading-relaxed max-w-lg mx-auto md:mx-0">
            Link your real Steam account to verify your identity. We use secure OpenID authentication—we never see your password.
          </p>

          <div className="pt-4 flex flex-col gap-4 items-center md:items-start">
            {/* Steam login button */}
            <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
              <button
                onClick={handleLogin}
                disabled={isRedirecting}
                className="relative group overflow-hidden px-8 py-4 rounded-xl font-bold text-lg
                  bg-steam-panel text-white border border-white/10 shadow-2xl
                  hover:border-primary/50 hover:shadow-primary/20 transition-all duration-300
                  disabled:opacity-70 disabled:cursor-not-allowed w-full sm:w-auto"
              >
                <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-primary/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="relative z-10 flex items-center justify-center gap-3">
                  {isRedirecting ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <LogIn className="w-5 h-5" />
                  )}
                  {isRedirecting ? "Connecting..." : "Login with Steam"}
                </div>
              </button>
              <p className="text-xs text-muted-foreground font-medium flex items-center gap-1">
                <ShieldAlert className="w-3 h-3" /> Secure redirect
              </p>
            </div>

            {/* Divider */}
            <div className="flex items-center gap-3 w-full max-w-sm">
              <div className="flex-1 h-px bg-white/10" />
              <span className="text-xs text-muted-foreground">or verify manually</span>
              <div className="flex-1 h-px bg-white/10" />
            </div>

            {/* Manual Steam ID / profile URL input */}
            <div className="flex flex-col gap-2 w-full max-w-sm">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={manualInput}
                  onChange={(e) => {
                    setManualInput(e.target.value);
                    setManualError("");
                  }}
                  onKeyDown={(e) => e.key === "Enter" && handleManualVerify()}
                  placeholder="Steam ID or profile link"
                  className={`flex-1 px-4 py-3 rounded-xl bg-white/5 border text-white placeholder:text-muted-foreground text-sm focus:outline-none focus:ring-1 transition-colors ${
                    manualError
                      ? "border-red-500/50 focus:border-red-500/50 focus:ring-red-500/20"
                      : "border-white/10 focus:border-primary/50 focus:ring-primary/30"
                  }`}
                />
                <button
                  onClick={handleManualVerify}
                  className="px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white hover:bg-white/10 hover:border-primary/40 transition-all duration-200 flex items-center gap-1"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
              {manualError && (
                <p className="text-xs text-red-400 px-1">{manualError}</p>
              )}
              <p className="text-xs text-muted-foreground px-1">
                For banned accounts that can't log in via Steam.
              </p>
            </div>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="relative hidden md:block"
        >
          <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-blue-500/20 blur-3xl rounded-full" />
          <div className="glass-panel p-8 rounded-3xl relative z-10 box-glow transform rotate-2 hover:rotate-0 transition-transform duration-500">
            <div className="flex items-center gap-6 mb-8">
              <div className="w-20 h-20 rounded-2xl bg-white/5 animate-pulse" />
              <div className="flex-1 space-y-3">
                <div className="h-6 w-3/4 bg-white/10 rounded-md animate-pulse" />
                <div className="h-4 w-1/2 bg-white/5 rounded-md animate-pulse" />
              </div>
            </div>
            <div className="space-y-4">
              <div className="h-12 w-full bg-white/5 rounded-xl animate-pulse" />
              <div className="h-12 w-full bg-white/5 rounded-xl animate-pulse delay-75" />
            </div>
            <div className="mt-8 pt-6 border-t border-white/10 flex justify-between items-center">
              <div className="h-4 w-24 bg-white/5 rounded animate-pulse" />
              <div className="h-8 w-8 rounded-full bg-primary/20 animate-pulse" />
            </div>
          </div>
        </motion.div>

      </div>
    </div>
  );
}
