"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase-browser";
import { useRouter } from "next/navigation";
import { useArenaStore } from "@/lib/store";
import type { Profile } from "@/lib/types";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const supabase = createClient();
  const { setUser, activeTab, setActiveTab } = useArenaStore();
  const [loading, setLoading] = useState(true);

  const tabs = [
    { label: "Mein Profil", icon: "◆" },
    { label: "Community", icon: "◈" },
    { label: "Projekte", icon: "▤" },
    { label: "Leaderboard", icon: "▲" },
  ];

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push("/auth");
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (profile) {
        setUser(profile as Profile);
      }
      setLoading(false);
    };

    init();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === "SIGNED_OUT") {
          setUser(null);
          router.push("/auth");
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl mb-3"
            style={{
              background: "linear-gradient(135deg, #F59E0B, #EF4444)",
              boxShadow: "0 4px 16px rgba(245,158,11,0.3)",
            }}>
            <span className="font-display text-lg font-extrabold text-white">BA</span>
          </div>
          <div className="text-sm" style={{ color: "rgba(255,255,255,0.4)" }}>Laden...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-6" style={{ padding: "20px 16px" }}>
      {/* Header */}
      <div className="max-w-[820px] mx-auto mb-5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-[38px] h-[38px] rounded-[10px] flex items-center justify-center text-base font-display font-extrabold text-white"
            style={{
              background: "linear-gradient(135deg, #F59E0B, #EF4444)",
              boxShadow: "0 4px 16px rgba(245,158,11,0.3)",
            }}>
            BA
          </div>
          <div>
            <h1 className="font-display text-xl font-extrabold tracking-tight">
              Bewerbungs<span style={{ color: "#F59E0B" }}>Arena</span>
            </h1>
            <p className="text-[11px] tracking-wide" style={{ color: "rgba(255,255,255,0.35)" }}>
              Gemeinsam grinden. Gemeinsam landen.
            </p>
          </div>
        </div>
        <button
          onClick={async () => {
            await supabase.auth.signOut();
          }}
          className="text-xs px-3 py-1.5 rounded-lg transition-all"
          style={{
            background: "rgba(255,255,255,0.04)",
            color: "rgba(255,255,255,0.4)",
            border: "1px solid rgba(255,255,255,0.06)",
          }}
        >
          Logout
        </button>
      </div>

      {/* Tabs */}
      <div className="max-w-[820px] mx-auto mb-[18px] flex gap-[3px] p-[3px] rounded-xl"
        style={{ background: "rgba(255,255,255,0.02)" }}>
        {tabs.map((tab, i) => (
          <button
            key={i}
            onClick={() => setActiveTab(i)}
            className="flex-1 py-2.5 px-1.5 rounded-[10px] border-none cursor-pointer font-body text-xs font-semibold transition-all flex items-center justify-center gap-[5px]"
            style={{
              background: activeTab === i ? "rgba(245,158,11,0.12)" : "transparent",
              color: activeTab === i ? "#F59E0B" : "rgba(255,255,255,0.35)",
            }}
          >
            <span className="text-sm">{tab.icon}</span> {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="max-w-[820px] mx-auto">
        {children}
      </div>
    </div>
  );
}
