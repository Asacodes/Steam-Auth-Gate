import { useRoute } from "wouter";
import { ShieldAlert, ArrowLeft } from "lucide-react";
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

  const { data: profile, isLoading, error } = useGetSteamProfile(steamId || "", {
    query: { enabled: !!steamId }
  });

  const { data: verifiedAccounts } = useGetVerifiedAccounts();
  const isAlreadyVerified = !!verifiedAccounts?.some(acc => acc.steamId === steamId);

  const verifyMutation = useVerifySteamAccount({
    mutation: {
      onSuccess: () => {
        // Invalidate the verified accounts list so the badge updates immediately
        queryClient.invalidateQueries({ queryKey: getGetVerifiedAccountsQueryKey() });
        toast({
          title: "Account Verified",
          description: "Your Steam account has been successfully verified.",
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
  const isVerifying = verifyMutation.isPending;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Steam Profile</h1>
        <Link href="/" className="text-sm font-medium text-muted-foreground hover:text-white transition-colors flex items-center gap-1">
          <ArrowLeft className="w-4 h-4" /> Sign out
        </Link>
      </div>

      <SteamProfileCard
        profile={profile}
        isVerified={isVerified}
        isVerifying={isVerifying}
        onVerify={() => verifyMutation.mutate({ data: { steamId: profile.steamId } })}
      />
    </div>
  );
}
