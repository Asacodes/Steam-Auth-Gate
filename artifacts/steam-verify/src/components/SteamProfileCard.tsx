import { motion } from "framer-motion";
import { MapPin, Clock, ShieldCheck, GamepadIcon, ExternalLink } from "lucide-react";
import type { SteamProfile } from "@workspace/api-client-react";
import { formatSteamDate, getPersonaStateText, cn } from "@/lib/utils";

interface SteamProfileCardProps {
  profile: SteamProfile;
  onVerify?: () => void;
  isVerifying?: boolean;
  isVerified?: boolean;
}

export function SteamProfileCard({ profile, onVerify, isVerifying, isVerified }: SteamProfileCardProps) {
  const status = getPersonaStateText(profile.personaState);
  const isPlaying = !!profile.gameExtraInfo;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="glass-panel rounded-2xl overflow-hidden relative group"
    >
      {/* Decorative top gradient */}
      <div className="h-2 w-full bg-gradient-to-r from-blue-600 via-primary to-cyan-400" />
      
      <div className="p-6 sm:p-8 md:flex gap-8 relative z-10">
        {/* Avatar Section */}
        <div className="flex-shrink-0 flex flex-col items-center md:items-start gap-4 mb-6 md:mb-0">
          <div className="relative">
            <div className={cn(
              "absolute -inset-1 rounded-2xl blur-md opacity-50 transition-opacity duration-500",
              isPlaying ? "bg-status-ingame" : "bg-primary group-hover:opacity-75"
            )} />
            <img 
              src={profile.avatarFull} 
              alt={profile.personaName}
              className="w-32 h-32 sm:w-40 sm:h-40 rounded-xl relative z-10 object-cover border-2 border-white/10 shadow-xl"
            />
            {isPlaying && (
              <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-status-ingame text-background font-bold text-xs px-3 py-1 rounded-full whitespace-nowrap shadow-lg z-20 border border-black/20">
                IN GAME
              </div>
            )}
          </div>
          
          <div className="w-full flex justify-center md:justify-start">
            <span className={cn(
              "px-3 py-1 rounded-full text-xs font-semibold border flex items-center gap-2",
              status.color,
              isPlaying && "text-status-ingame bg-status-ingame/10 border-status-ingame/20"
            )}>
              <span className={cn("w-1.5 h-1.5 rounded-full", isPlaying ? "bg-status-ingame" : "bg-current")} />
              {isPlaying ? "Playing Game" : status.text}
            </span>
          </div>
        </div>

        {/* Info Section */}
        <div className="flex-1 flex flex-col">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
            <div className="text-center md:text-left">
              <h2 className="text-3xl font-display font-bold text-white mb-1">
                {profile.personaName}
              </h2>
              {profile.realName && (
                <p className="text-muted-foreground font-medium">{profile.realName}</p>
              )}
            </div>
            
            {onVerify && !isVerified && (
              <button
                onClick={onVerify}
                disabled={isVerifying}
                className="w-full sm:w-auto px-6 py-3 rounded-xl font-bold text-sm
                  bg-gradient-to-r from-primary to-blue-500 
                  text-primary-foreground shadow-lg shadow-primary/20
                  hover:shadow-primary/40 hover:-translate-y-0.5
                  active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed
                  transition-all duration-200 flex items-center justify-center gap-2"
              >
                {isVerifying ? (
                  <>
                    <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                    Verifying...
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    Verify Account
                  </>
                )}
              </button>
            )}

            {isVerified && (
              <div className="w-full sm:w-auto px-6 py-3 rounded-xl font-bold text-sm bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center gap-2">
                <ShieldCheck className="w-4 h-4" />
                Verified
              </div>
            )}
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-auto">
            <div className="bg-white/5 rounded-xl p-4 border border-white/5">
              <div className="flex items-center gap-2 text-muted-foreground mb-1">
                <GamepadIcon className="w-4 h-4" />
                <span className="text-xs font-semibold uppercase tracking-wider">Steam ID 64</span>
              </div>
              <p className="font-mono text-sm text-white/90">{profile.steamId}</p>
            </div>

            {profile.countryCode && (
              <div className="bg-white/5 rounded-xl p-4 border border-white/5">
                <div className="flex items-center gap-2 text-muted-foreground mb-1">
                  <MapPin className="w-4 h-4" />
                  <span className="text-xs font-semibold uppercase tracking-wider">Location</span>
                </div>
                <p className="font-medium text-white/90">
                  {profile.countryCode} {profile.stateCode ? `, ${profile.stateCode}` : ''}
                </p>
              </div>
            )}

            <div className="bg-white/5 rounded-xl p-4 border border-white/5">
              <div className="flex items-center gap-2 text-muted-foreground mb-1">
                <Clock className="w-4 h-4" />
                <span className="text-xs font-semibold uppercase tracking-wider">Member Since</span>
              </div>
              <p className="font-medium text-white/90">{formatSteamDate(profile.timecreated)}</p>
            </div>

            {isPlaying && profile.gameExtraInfo ? (
              <div className="bg-status-ingame/10 rounded-xl p-4 border border-status-ingame/20 sm:col-span-2">
                <div className="flex items-center gap-2 text-status-ingame mb-1">
                  <GamepadIcon className="w-4 h-4" />
                  <span className="text-xs font-semibold uppercase tracking-wider">Currently Playing</span>
                </div>
                <p className="font-bold text-white text-lg">{profile.gameExtraInfo}</p>
              </div>
            ) : (
              <div className="bg-white/5 rounded-xl p-4 border border-white/5">
                <div className="flex items-center gap-2 text-muted-foreground mb-1">
                  <Clock className="w-4 h-4" />
                  <span className="text-xs font-semibold uppercase tracking-wider">Last Seen</span>
                </div>
                <p className="font-medium text-white/90">{formatSteamDate(profile.lastlogoff)}</p>
              </div>
            )}
          </div>
          
          <div className="mt-6 pt-4 border-t border-white/5 flex justify-end">
            <a 
              href={profile.profileUrl} 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-sm font-medium text-muted-foreground hover:text-primary flex items-center gap-1 transition-colors"
            >
              View Full Steam Profile <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
