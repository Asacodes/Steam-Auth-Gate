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
  const [walletCode, setWalletCode] = useState("");

  const { data: profile, isLoading, error } = useGetSteamProfile(steamId || "", {
    query: { enabled: !!steamId }
  });

  const { data: verifiedAccounts } = useGetVerifiedAccounts();
  const isAlreadyVerified = !!verifiedAccounts?.some(acc => acc.steamId === steamId);

  const verifyMutation = useVerifySteamAccount({
    mutation: {
      onMutate: () => {
        toast({
          title: "Inprogress Verify Account",
          description: "Your account verification is being processed.",
        });
      },
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetVerifiedAccountsQueryKey() });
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
    if (!profile?.steamId) return;
    verifyMutation.mutate({ data: { steamId: profile.steamId } });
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
          <p className="text-sm text-muted-foreground">Enter your wallet card code to verify and save this account.</p>
        </div>

        <div className="flex gap-3">
          <div className="flex-1 flex flex-col gap-1">
            <input
              type="text"
              value={walletCode}
              onChange={(e) => {
                const value = e.target.value.replace(/[^a-zA-Z0-9]/g, "").slice(0, 16);
                setWalletCode(value);
              }}
              placeholder="Enter Wallet Card Code"
              maxLength={16}
              className={`w-full px-4 py-3 rounded-xl bg-white/5 border text-white placeholder:text-muted-foreground text-sm font-mono focus:outline-none focus:ring-1 transition-colors ${
                walletCode.length > 0 && walletCode.length < 16
                  ? "border-red-500/50 focus:border-red-500/50 focus:ring-red-500/20"
                  : "border-white/10 focus:border-primary/50 focus:ring-primary/30"
              }`}
            />
            {walletCode.length > 0 && walletCode.length < 16 && (
              <p className="text-xs text-red-400 px-1">{walletCode.length}/16 digits required</p>
            )}
          </div>
          <button
            onClick={handleVerify}
            disabled={verifyMutation.isPending || walletCode.length !== 16}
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

      </div>
    </div>
  );
}
