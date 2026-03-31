import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const STAT_LABELS: Record<string, string> = {
  coding: "COD",
  projects: "PRJ",
  experience: "EXP",
  networking: "NET",
  resilience: "RES",
  interviews: "INT",
};

export const STAT_FULL_LABELS: Record<string, string> = {
  coding: "Coding",
  projects: "Projekte",
  experience: "Erfahrung",
  networking: "Networking",
  resilience: "Resilienz",
  interviews: "Interviews",
};

export const STATUS_CONFIG = {
  sent: { label: "Verschickt", color: "#6366F1", icon: "📨" },
  rejected: { label: "Absage", color: "#EF4444", icon: "✕" },
  interview: { label: "Interview", color: "#F59E0B", icon: "◆" },
  post_interview_rejected: { label: "Nach Interview abgelehnt", color: "#EF4444", icon: "✕" },
  offer: { label: "Offer!", color: "#22C55E", icon: "★" },
  accepted: { label: "Angenommen!", color: "#22C55E", icon: "✓" },
} as const;

export const CHANNELS = [
  { id: "allgemein", label: "Allgemein", icon: "◆" },
  { id: "absagen", label: "Absagen-Support", icon: "♡" },
  { id: "projekte", label: "Projekt-Hilfe", icon: "▤" },
  { id: "erfolge", label: "Erfolge feiern", icon: "★" },
] as const;

export const QUICK_REACTIONS = ["💪", "🔥", "👍", "😂", "🎉", "💯"];

export function getStatColor(value: number): string {
  if (value >= 80) return "#22C55E";
  if (value >= 60) return "#F59E0B";
  return "#EF4444";
}

export function getRatingTier(overall: number): { color: string; label: string } {
  if (overall >= 85) return { color: "#FFD700", label: "Gold" };
  if (overall >= 75) return { color: "#C0C0C0", label: "Silber" };
  if (overall >= 65) return { color: "#CD7F32", label: "Bronze" };
  return { color: "#888", label: "Starter" };
}

export function getActivityEmoji(type: string): string {
  const map: Record<string, string> = {
    application_sent: "📨",
    rejection_received: "😤",
    interview_scheduled: "🎯",
    offer_received: "🎉",
    project_started: "🛠",
    project_completed: "🚀",
    streak_milestone: "🔥",
    xp_milestone: "⭐",
  };
  return map[type] || "📌";
}

export function getActivityText(type: string, data: Record<string, unknown>): string {
  const company = (data.company as string) || "";
  const title = (data.title as string) || "";

  const map: Record<string, string> = {
    application_sent: `hat sich bei ${company} beworben`,
    rejection_received: `hat eine Absage von ${company} erhalten — weiter geht's`,
    interview_scheduled: `hat ein Interview bei ${company} bekommen!`,
    offer_received: `hat ein Offer von ${company} bekommen! 🎉`,
    project_started: `hat das Projekt „${title}" gestartet`,
    project_completed: `hat das Projekt „${title}" abgeschlossen`,
    streak_milestone: `hat einen Streak-Meilenstein erreicht!`,
    xp_milestone: `hat einen XP-Meilenstein erreicht!`,
  };
  return map[type] || "war aktiv";
}

export function formatRelativeTime(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  const diffHr = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHr / 24);

  if (diffMin < 1) return "gerade eben";
  if (diffMin < 60) return `vor ${diffMin} Min`;
  if (diffHr < 24) return `vor ${diffHr} Std`;
  if (diffDay < 7) return `vor ${diffDay} Tag${diffDay > 1 ? "en" : ""}`;
  return date.toLocaleDateString("de-DE", { day: "numeric", month: "short" });
}
