"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase-browser";
import { useArenaStore } from "@/lib/store";
import type { LeaderboardEntry } from "@/lib/types";

export function Leaderboard() {
  const { user } = useArenaStore();
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase
        .from("leaderboard")
        .select("*")
        .limit(50);
      if (data) setEntries(data as LeaderboardEntry[]);
      setLoading(false);
    };
    fetch();
  }, []);

  if (loading) {
    return (
      <div className="rounded-2xl p-5" style={{
        background: "rgba(255,255,255,0.02)",
        border: "1px solid rgba(255,255,255,0.06)",
      }}>
        <div className="text-xs" style={{ color: "rgba(255,255,255,0.3)" }}>Leaderboard laden...</div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl p-5" style={{
      background: "rgba(255,255,255,0.02)",
      border: "1px solid rgba(255,255,255,0.06)",
    }}>
      <div className="font-display text-base font-bold mb-1"
        style={{ color: "rgba(255,255,255,0.9)" }}>
        Leaderboard
      </div>
      <div className="text-xs mb-4" style={{ color: "rgba(255,255,255,0.35)" }}>
        Wer grinded am härtesten?
      </div>

      {entries.length === 0 ? (
        <div className="text-center py-8">
          <div className="text-2xl mb-2">🏆</div>
          <div className="text-xs" style={{ color: "rgba(255,255,255,0.3)" }}>
            Noch keine Einträge — trag deine erste Bewerbung ein!
          </div>
        </div>
      ) : (
        entries.map((p, i) => {
          const medal = i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `#${i + 1}`;
          const isMe = p.id === user?.id;

          return (
            <div
              key={p.id}
              className="flex items-center gap-3 -mx-2 px-2"
              style={{
                padding: "12px 8px",
                borderBottom: i < entries.length - 1
                  ? "1px solid rgba(255,255,255,0.04)" : "none",
                background: isMe ? "rgba(245,158,11,0.04)" : "transparent",
                borderRadius: isMe ? 10 : 0,
              }}
            >
              <div className="w-[30px] text-center font-display font-bold"
                style={{
                  fontSize: typeof medal === "string" && medal.length <= 2 ? 20 : 13,
                  color: "rgba(255,255,255,0.4)",
                }}>
                {medal}
              </div>

              <div className="w-9 h-9 rounded-[10px] flex items-center justify-center text-sm font-display font-bold text-white flex-shrink-0"
                style={{
                  background: `linear-gradient(135deg, ${p.card_color1}, ${p.card_color2})`,
                  boxShadow: `0 2px 8px ${p.card_color1}40`,
                }}>
                {p.overall}
              </div>

              <div className="flex-1">
                <div className="text-sm font-semibold" style={{ color: "rgba(255,255,255,0.9)" }}>
                  {p.country_flag} {p.display_name}{" "}
                  {isMe && <span className="text-[11px]" style={{ color: "#F59E0B" }}>(DU)</span>}
                </div>
                <div className="text-[11px]" style={{ color: "rgba(255,255,255,0.35)" }}>
                  {p.role} • {p.university}
                </div>
              </div>

              <div className="text-right">
                <div className="font-display text-lg font-bold" style={{ color: "rgba(255,255,255,0.9)" }}>
                  {p.total_applications}
                </div>
                <div className="text-[10px]" style={{ color: "rgba(255,255,255,0.3)" }}>
                  Bewerbungen
                </div>
              </div>

              <div className="text-right min-w-[50px]">
                <div className="text-xs font-semibold"
                  style={{ color: p.total_offers > 0 ? "#22C55E" : "#F59E0B" }}>
                  {p.total_offers > 0
                    ? `${p.total_offers} Offer${p.total_offers > 1 ? "s" : ""}`
                    : `${p.total_interviews} Int.`}
                </div>
                <div className="text-[10px]" style={{ color: "rgba(255,255,255,0.3)" }}>
                  🔥 {p.streak_days}d
                </div>
              </div>
            </div>
          );
        })
      )}

      <div className="mt-4 text-center p-4 rounded-xl"
        style={{
          background: "rgba(245,158,11,0.04)",
          border: "1px solid rgba(245,158,11,0.1)",
        }}>
        <div className="text-[13px] font-semibold" style={{ color: "#F59E0B" }}>
          Es ist ein Zahlenspiel. Bleib dran.
        </div>
        <div className="text-xs mt-1" style={{ color: "rgba(255,255,255,0.35)" }}>
          Jede Bewerbung bringt dich näher ans Ziel.
        </div>
      </div>
    </div>
  );
}
