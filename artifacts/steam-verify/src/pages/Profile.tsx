import { useState } from "react";
import { useRoute } from "wouter";
import { ShieldAlert, ArrowLeft, ShieldCheck, Loader2 } from "lucide-react";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { SteamProfileCard } from "@/components/SteamProfileCard";
import {
  useGetSteamProfile,
  useVerifySteamAccount,
  useGetVerifiedAccounts,
  getGetVerifiedAccountsQueryKey,
} from "@workspace/api-client-react";

export default function Profile() {
  const [, params] = useRoute("/profile/:id");
  const steamId = params?.id;
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [inputSteamId, setInputSteamId] = useState(steamId || "");

  const { data: profile, isLoading, error } = useGetSteamProfile(steamId || "", {
    query: { enabled: !!steamId }
  });

  const { data: verifiedAccounts } = useGetVerifiedAccounts();
  const isAlreadyVerified = !!verifiedAccounts?.some(acc => acc.steamId === inputSteamId);

  const verifyMutation = useVerifySteamAccount({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetVerifiedAccountsQueryKey() });
        toast({
          title: "Account Verified",
          description: "The Steam account has been successfully verified.",
        });
      },
      onError: (err) => {
        toast({
          title: "Verification Failed",
          description: err.message || "An error occurred during verification.",
          variant: "destructive",
        });
      }
    }
  });

  const handleVerify = () => {
    if (!inputSteamId.trim()) return;
    verifyMutation.mutate({ data: { steamId: inputSteamId.trim() } });
  };

  if (!steamId) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold mb-4">No Profile ID Provided</h2>
        <Link href="/" className="text-primary hover:underline">Return Home</Link>
      </div>
    );
  }

  if (isLoading) {
    return <LoadingSpinner text="Fetching Profile Data..." />;
  }

  if (error || !profile) {
    return (
      <div className="max-w-md mx-auto text-center py-20 glass-panel rounded-2xl p-8">
        <ShieldAlert className="w-12 h-12 text-destructive mx-auto mb-4" />
        <h2 className="text-2xl font-bold mb-2">Profile Not Found</h2>
        <p className="text-muted-foreground mb-6">
          {error?.message || "We couldn't retrieve the Steam profile information."}
        </p>
        <Link href="/" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors font-medium">
          <ArrowLeft className="w-4 h-4" /> Back to Login
        </Link>
      </div>
    );
  }

  const isVerified = isAlreadyVerified || verifyMutation.isSuccess;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Steam Profile</h1>
        <Link href="/" className="text-sm font-medium text-muted-foreground hover:text-white transition-colors flex items-center gap-1">
          <ArrowLeft className="w-4 h-4" /> Sign out
        </Link>
      </div>

      <SteamProfileCard profile={profile} />

      {/* Verify Account Box */}
      <div className="glass-panel rounded-2xl p-6 border border-white/5 space-y-4">
        <div>
          <h3 className="text-lg font-bold text-white mb-1">Verify Account</h3>
          <p className="text-sm text-muted-foreground">Enter a Steam ID to verify and save the account.</p>
        </div>

        <div className="flex gap-3">
          <input
            type="text"
            value={inputSteamId}
            onChange={(e) => {
              setInputSteamId(e.target.value);
              verifyMutation.reset();
            }}
            placeholder="Enter Steam ID 64 (e.g. 76561198xxxxxxxxx)"
            className="flex-1 px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-muted-foreground text-sm font-mono focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/30 transition-colors"
          />
          <button
            onClick={handleVerify}
            disabled={verifyMutation.isPending || !inputSteamId.trim()}
            className="px-6 py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-primary to-blue-500 text-white shadow-lg shadow-primary/20 hover:shadow-primary/40 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 transition-all duration-200 flex items-center gap-2 whitespace-nowrap"
          >
            {verifyMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Verifying...
              </>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4" />
                Verify
              </>
            )}
          </button>
        </div>

        {isVerified && (
          <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-semibold">
            <ShieldCheck className="w-4 h-4 flex-shrink-0" />
            Account <span className="font-mono">{inputSteamId}</span> is verified.
          </div>
        )}
      </div>
    </div>
  );
}
