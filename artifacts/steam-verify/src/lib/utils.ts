import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatSteamDate(unixTimestamp?: number) {
  if (!unixTimestamp) return "Unknown";
  return new Date(unixTimestamp * 1000).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

export function getPersonaStateText(state?: number): { text: string; color: string } {
  switch (state) {
    case 0: return { text: "Offline", color: "text-status-offline bg-status-offline/10 border-status-offline/20" };
    case 1: return { text: "Online", color: "text-status-online bg-status-online/10 border-status-online/20" };
    case 2: return { text: "Busy", color: "text-orange-400 bg-orange-400/10 border-orange-400/20" };
    case 3: return { text: "Away", color: "text-orange-400 bg-orange-400/10 border-orange-400/20" };
    case 4: return { text: "Snooze", color: "text-orange-400 bg-orange-400/10 border-orange-400/20" };
    case 5: return { text: "Looking to Trade", color: "text-status-online bg-status-online/10 border-status-online/20" };
    case 6: return { text: "Looking to Play", color: "text-status-online bg-status-online/10 border-status-online/20" };
    default: return { text: "Unknown", color: "text-status-offline bg-status-offline/10 border-status-offline/20" };
  }
}
