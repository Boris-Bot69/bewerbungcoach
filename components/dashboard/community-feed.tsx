"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase-browser";
import { getActivityEmoji, getActivityText, formatRelativeTime } from "@/lib/utils";
import type { Activity } from "@/lib/types";

export function CommunityFeed() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase
        .from("activities")
        .select("*, profiles:user_id (username, display_name, card_color1)")
        .order("created_at", { ascending: false })
        .limit(20);

      if (data) setActivities(data as Activity[]);
      setLoading(false);
    };
    fetch();

    // Realtime subscription
    const channel = supabase
      .channel("activities-feed")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "activities" },
        async (payload) => {
          const { data } = await supabase
            .from("activities")
            .select("*, profiles:user_id (username, display_name, card_color1)")
            .eq("id", payload.new.id)
            .single();
          if (data) {
            setActivities((prev) => [data as Activity, ...prev].slice(0, 20));
          }
        }
      )
      .subscribe();

    return () => { channel.unsubscribe(); };
  }, []);

  if (loading) {
    return (
      <div className="rounded-2xl p-5" style={{
        background: "rgba(255,255,255,0.02)",
        border: "1px solid rgba(255,255,255,0.06)",
      }}>
        <div className="text-xs" style={{ color: "rgba(255,255,255,0.3)" }}>Feed laden...</div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl p-5" style={{
      background: "rgba(255,255,255,0.02)",
      border: "1px solid rgba(255,255,255,0.06)",
    }}>
      <div className="font-display text-[15px] font-bold mb-3.5"
        style={{ color: "rgba(255,255,255,0.9)" }}>
        Community Feed
      </div>

      {activities.length === 0 ? (
        <div className="text-center py-8">
          <div className="text-2xl mb-2">📭</div>
          <div className="text-xs" style={{ color: "rgba(255,255,255,0.3)" }}>
            Noch keine Aktivitäten — sei der Erste!
          </div>
        </div>
      ) : (
        activities.map((item, i) => (
          <div
            key={item.id}
            className="flex gap-2.5 items-start py-2.5"
            style={{
              borderBottom:
                i < activities.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none",
            }}
          >
            <span className="text-lg flex-shrink-0">
              {getActivityEmoji(item.type)}
            </span>
            <div className="flex-1">
              <div className="text-[13px]" style={{ color: "rgba(255,255,255,0.7)" }}>
                <strong style={{ color: "rgba(255,255,255,0.9)" }}>
                  {item.profiles?.display_name || "Anonym"}
                </strong>{" "}
                {getActivityText(item.type, item.data as Record<string, unknown>)}
              </div>
              <div className="text-[10px] mt-0.5" style={{ color: "rgba(255,255,255,0.3)" }}>
                {formatRelativeTime(item.created_at)}
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
