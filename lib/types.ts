export type ApplicationStatus =
  | "sent"
  | "rejected"
  | "interview"
  | "post_interview_rejected"
  | "offer"
  | "accepted";

export type ProjectStatus = "not_started" | "in_progress" | "completed";

export type ActivityType =
  | "application_sent"
  | "rejection_received"
  | "interview_scheduled"
  | "offer_received"
  | "project_started"
  | "project_completed"
  | "streak_milestone"
  | "xp_milestone";

export interface Profile {
  id: string;
  username: string;
  display_name: string;
  role: string;
  level: string;
  university: string;
  country_flag: string;
  motto: string;
  badge: string;
  avatar_url: string | null;
  card_color1: string;
  card_color2: string;
  card_accent: string;
  stat_coding: number;
  stat_projects: number;
  stat_experience: number;
  stat_networking: number;
  stat_resilience: number;
  stat_interviews: number;
  overall: number;
  xp: number;
  streak_days: number;
  streak_last_date: string | null;
  longest_streak: number;
  created_at: string;
  updated_at: string;
}

export interface Application {
  id: string;
  user_id: string;
  company: string;
  role: string;
  status: ApplicationStatus;
  applied_at: string;
  response_at: string | null;
  feedback: string | null;
  rejection_reason: string | null;
  notes: string | null;
  url: string | null;
  created_at: string;
  updated_at: string;
}

export interface UserProject {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  skills: string[];
  status: ProjectStatus;
  github_url: string | null;
  live_url: string | null;
  xp_earned: number;
  started_at: string | null;
  completed_at: string | null;
  created_at: string;
}

export interface ChatMessage {
  id: string;
  user_id: string;
  channel: string;
  content: string;
  created_at: string;
  // joined data
  profiles?: Pick<Profile, "username" | "display_name" | "card_color1" | "badge">;
  reactions?: ChatReaction[];
}

export interface ChatReaction {
  id: string;
  message_id: string;
  user_id: string;
  emoji: string;
  created_at: string;
}

export interface Activity {
  id: string;
  user_id: string;
  type: ActivityType;
  data: Record<string, unknown>;
  created_at: string;
  // joined
  profiles?: Pick<Profile, "username" | "display_name" | "card_color1">;
}

export interface PromptTemplate {
  id: string;
  title: string;
  description: string | null;
  skills: string[];
  difficulty: string;
  duration: string;
  xp_reward: number;
  prompt_text: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
}

export interface LeaderboardEntry {
  id: string;
  username: string;
  display_name: string;
  role: string;
  university: string;
  country_flag: string;
  badge: string;
  overall: number;
  card_color1: string;
  card_color2: string;
  card_accent: string;
  streak_days: number;
  xp: number;
  stat_coding: number;
  stat_projects: number;
  stat_experience: number;
  stat_networking: number;
  stat_resilience: number;
  stat_interviews: number;
  total_applications: number;
  total_rejections: number;
  total_interviews: number;
  total_offers: number;
  total_pending: number;
}

// Helper for FIFA card stats display
export interface CardStats {
  coding: number;
  projects: number;
  experience: number;
  networking: number;
  resilience: number;
  interviews: number;
}

export function profileToCardStats(p: Profile): CardStats {
  return {
    coding: p.stat_coding,
    projects: p.stat_projects,
    experience: p.stat_experience,
    networking: p.stat_networking,
    resilience: p.stat_resilience,
    interviews: p.stat_interviews,
  };
}
