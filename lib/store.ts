import { create } from "zustand";
import type { Profile, Application, LeaderboardEntry } from "./types";

interface ArenaStore {
  // Auth
  user: Profile | null;
  setUser: (user: Profile | null) => void;

  // Applications
  applications: Application[];
  setApplications: (apps: Application[]) => void;
  addApplication: (app: Application) => void;
  updateApplication: (id: string, updates: Partial<Application>) => void;

  // Leaderboard
  leaderboard: LeaderboardEntry[];
  setLeaderboard: (lb: LeaderboardEntry[]) => void;

  // UI state
  activeTab: number;
  setActiveTab: (tab: number) => void;
}

export const useArenaStore = create<ArenaStore>((set) => ({
  user: null,
  setUser: (user) => set({ user }),

  applications: [],
  setApplications: (applications) => set({ applications }),
  addApplication: (app) =>
    set((state) => ({ applications: [app, ...state.applications] })),
  updateApplication: (id, updates) =>
    set((state) => ({
      applications: state.applications.map((a) =>
        a.id === id ? { ...a, ...updates } : a
      ),
    })),

  leaderboard: [],
  setLeaderboard: (leaderboard) => set({ leaderboard }),

  activeTab: 0,
  setActiveTab: (activeTab) => set({ activeTab }),
}));
