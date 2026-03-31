"use client";

import { useEffect } from "react";
import { createClient } from "@/lib/supabase-browser";
import { useArenaStore } from "@/lib/store";
import { profileToCardStats } from "@/lib/types";
import { FUTCard } from "@/components/cards/fut-card";
import { AppTracker, QuickLogButtons } from "@/components/dashboard/app-tracker";
import { CommunityChat } from "@/components/chat/community-chat";
import { CommunityFeed } from "@/components/dashboard/community-feed";
import { ProjectPrompts } from "@/components/dashboard/project-prompts";
import { Leaderboard } from "@/components/dashboard/leaderboard";

export default function DashboardPage() {
  const { user, applications, setApplications, activeTab } = useArenaStore();
  const supabase = createClient();

  // Fetch user's applications on mount
  useEffect(() => {
    if (!user) return;
    const fetchApps = async () => {
      const { data } = await supabase
        .from("applications")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      if (data) setApplications(data);
    };
    fetchApps();
  }, [user]);

  if (!user) return null;

  return (
    <>
      {/* MEIN PROFIL */}
      {activeTab === 0 && (
        <div className="flex flex-col gap-[18px]">
          <div className="flex gap-5 items-start flex-wrap justify-center">
            <FUTCard
              name={user.display_name}
              role={user.role || "Bewerber"}
              university={user.university || ""}
              flag={user.country_flag || "🇩🇪"}
              badge={user.badge}
              overall={user.overall}
              stats={profileToCardStats(user)}
              color1={user.card_color1}
              color2={user.card_color2}
              accent={user.card_accent}
              isUser
              glowing
            />
            <div className="flex-1 min-w-[280px] flex flex-col gap-3.5">
              <AppTracker />
              <QuickLogButtons />

              {/* Motivational banner */}
              <div className="rounded-[14px] p-4 text-center"
                style={{
                  background: "linear-gradient(135deg, rgba(245,158,11,0.08), rgba(239,68,68,0.05))",
                  border: "1px solid rgba(245,158,11,0.15)",
                }}>
                <div className="text-2xl mb-1.5">😤</div>
                <div className="font-display text-sm font-bold" style={{ color: "#F59E0B" }}>
                  {applications.filter(a => a.status === "rejected").length} Absagen?
                  Das sind {applications.filter(a => a.status === "rejected").length} Lektionen.
                </div>
                <div className="text-xs mt-1" style={{ color: "rgba(255,255,255,0.4)" }}>
                  Jede bringt dich näher ans Ziel. Dran bleiben zahlt sich aus.
                </div>
              </div>
            </div>
          </div>

          {/* Recent applications list */}
          {applications.length > 0 && (
            <div className="rounded-2xl p-5" style={{
              background: "rgba(255,255,255,0.02)",
              border: "1px solid rgba(255,255,255,0.06)",
            }}>
              <div className="font-display text-[15px] font-bold mb-3"
                style={{ color: "rgba(255,255,255,0.9)" }}>
                Letzte Bewerbungen
              </div>
              {applications.slice(0, 8).map((app) => {
                const statusColors: Record<string, string> = {
                  sent: "#6366F1",
                  rejected: "#EF4444",
                  interview: "#F59E0B",
                  post_interview_rejected: "#EF4444",
                  offer: "#22C55E",
                  accepted: "#22C55E",
                };
                const statusLabels: Record<string, string> = {
                  sent: "Verschickt",
                  rejected: "Absage",
                  interview: "Interview",
                  post_interview_rejected: "Nach Interview abgelehnt",
                  offer: "Offer!",
                  accepted: "Angenommen!",
                };

                return (
                  <div key={app.id} className="flex items-center gap-3 py-3"
                    style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                    <div className="flex-1">
                      <div className="text-sm font-semibold" style={{ color: "rgba(255,255,255,0.9)" }}>
                        {app.company}
                      </div>
                      <div className="text-[11px]" style={{ color: "rgba(255,255,255,0.4)" }}>
                        {app.role} • {new Date(app.applied_at).toLocaleDateString("de-DE")}
                      </div>
                      {app.feedback && (
                        <div className="text-[11px] mt-1 px-2 py-1 rounded-md inline-block"
                          style={{
                            background: "rgba(245,158,11,0.06)",
                            border: "1px solid rgba(245,158,11,0.12)",
                            color: "#F59E0B",
                          }}>
                          💬 {app.feedback}
                        </div>
                      )}
                    </div>
                    <span className="text-[11px] font-semibold px-2.5 py-1 rounded-lg"
                      style={{
                        background: `${statusColors[app.status]}15`,
                        color: statusColors[app.status],
                      }}>
                      {statusLabels[app.status]}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* COMMUNITY */}
      {activeTab === 1 && (
        <div className="flex flex-col gap-[18px]">
          <CommunityChat userId={user.id} username={user.display_name} />
          <CommunityFeed />
        </div>
      )}

      {/* PROJEKTE */}
      {activeTab === 2 && <ProjectPrompts />}

      {/* LEADERBOARD */}
      {activeTab === 3 && <Leaderboard />}
    </>
  );
}
