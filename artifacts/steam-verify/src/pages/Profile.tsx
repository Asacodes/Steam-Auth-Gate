import { useEffect } from "react";
import { useRoute } from "wouter";
import { ShieldAlert, ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { SteamProfileCard } from "@/components/SteamProfileCard";
import { 
  useGetSteamProfile, 
  useVerifySteamAccount,
  useGetVerifiedAccounts 
} from "@workspace/api-client-react";

export default function Profile() {
  const [, params] = useRoute("/profile/:id");
  const steamId = params?.id;
  const { toast } = useToast();

  const { data: profile, isLoading, error } = useGetSteamProfile(steamId || "", {
    query: { enabled: !!steamId }
  });

  const { data: verifiedAccounts } = useGetVerifiedAccounts();
  const isAlreadyVerified = verifiedAccounts?.some(acc => acc.steamId === steamId);

  const verifyMutation = useVerifySteamAccount({
    mutation: {
      onSuccess: () => {
        toast({
          title: "Account Verified",
          description: "Your Steam account has been successfully verified.",
        });
      },
      onError: () => {
        // Silently fail auto-verify — user can retry if needed
      }
    }
  });

  // Auto-verify as soon as the profile loads and it's not already verified
  useEffect(() => {
    if (profile && !isAlreadyVerified && !verifyMutation.isPending && !verifyMutation.isSuccess) {
      verifyMutation.mutate({ data: { steamId: profile.steamId } });
    }
  }, [profile, isAlreadyVerified]);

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
      />
    </div>
  );
}
