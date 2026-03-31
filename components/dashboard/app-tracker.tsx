"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase-browser";
import { useArenaStore } from "@/lib/store";
import { STATUS_CONFIG } from "@/lib/utils";
import type { ApplicationStatus } from "@/lib/types";

export function AppTracker() {
  const { user, applications, addApplication } = useArenaStore();
  const supabase = createClient();

  const counts = {
    sent: applications.filter((a) => a.status === "sent").length,
    rejected: applications.filter((a) => ["rejected", "post_interview_rejected"].includes(a.status)).length,
    interview: applications.filter((a) => a.status === "interview").length,
    offer: applications.filter((a) => ["offer", "accepted"].includes(a.status)).length,
  };
  const total = applications.length;

  return (
    <div className="rounded-2xl p-5" style={{
      background: "rgba(255,255,255,0.03)",
      border: "1px solid rgba(255,255,255,0.06)",
    }}>
      <div className="flex justify-between items-center mb-4">
        <span className="font-display text-[15px] font-bold" style={{ color: "rgba(255,255,255,0.9)" }}>
          Bewerbungs-Tracker
        </span>
        {user && user.streak_days > 0 && (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg"
            style={{ background: "rgba(255,255,255,0.05)" }}>
            <span className="text-sm">🔥</span>
            <span className="font-display text-[13px] font-bold" style={{ color: "#F59E0B" }}>
              {user.streak_days} Tage Streak
            </span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-3 mb-4">
        <span className="font-display text-4xl font-extrabold text-white">{total}</span>
        <div className="text-xs leading-snug" style={{ color: "rgba(255,255,255,0.4)" }}>
          Bewerbungen<br />verschickt
        </div>
      </div>

      {/* Stacked bar */}
      {total > 0 && (
        <div className="flex h-3 rounded-md overflow-hidden mb-3 gap-0.5">
          {[
            { key: "rejected", value: counts.rejected },
            { key: "sent", value: counts.sent },
            { key: "interview", value: counts.interview },
            { key: "offer", value: counts.offer },
          ].map(
            (seg) =>
              seg.value > 0 && (
                <div
                  key={seg.key}
                  style={{
                    width: `${(seg.value / total) * 100}%`,
                    background: STATUS_CONFIG[seg.key as keyof typeof STATUS_CONFIG]?.color || "#666",
                    transition: "width 0.8s ease",
                  }}
                />
              )
          )}
        </div>
      )}

      <div className="grid grid-cols-4 gap-2">
        {[
          { label: "Absagen", value: counts.rejected, color: "#EF4444" },
          { label: "Ausstehend", value: counts.sent, color: "#6366F1" },
          { label: "Interviews", value: counts.interview, color: "#F59E0B" },
          { label: "Offers", value: counts.offer, color: "#22C55E" },
        ].map((seg, i) => (
          <div key={i} className="text-center">
            <div className="text-[11px] font-display font-bold" style={{ color: seg.color }}>
              {seg.value}
            </div>
            <div className="text-[10px]" style={{ color: "rgba(255,255,255,0.35)" }}>
              {seg.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Quick-log buttons for adding applications
export function QuickLogButtons() {
  const { user, addApplication } = useArenaStore();
  const [showModal, setShowModal] = useState(false);
  const [logType, setLogType] = useState<ApplicationStatus>("sent");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [feedback, setFeedback] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const supabase = createClient();

  const buttons = [
    { label: "+ Bewerbung", status: "sent" as const, bg: "#6366F1", icon: "📨" },
    { label: "+ Absage", status: "rejected" as const, bg: "#EF4444", icon: "✕" },
    { label: "+ Interview", status: "interview" as const, bg: "#F59E0B", icon: "◆" },
    { label: "+ Offer!", status: "offer" as const, bg: "#22C55E", icon: "★" },
  ];

  const handleLog = async () => {
    if (!user || !company.trim()) return;
    setSubmitting(true);

    const newApp = {
      user_id: user.id,
      company: company.trim(),
      role: role.trim() || "Nicht angegeben",
      status: logType,
      feedback: feedback.trim() || null,
    };

    const { data, error } = await supabase
      .from("applications")
      .insert(newApp)
      .select()
      .single();

    if (!error && data) {
      addApplication(data);
    }

    setCompany("");
    setRole("");
    setFeedback("");
    setShowModal(false);
    setSubmitting(false);
  };

  return (
    <>
      <div className="grid grid-cols-2 gap-2">
        {buttons.map((btn, i) => (
          <button
            key={i}
            onClick={() => {
              setLogType(btn.status);
              setShowModal(true);
            }}
            className="flex items-center justify-center gap-1.5 rounded-[10px] py-2.5 px-3 cursor-pointer font-body font-semibold text-xs transition-all hover:brightness-110"
            style={{
              background: `${btn.bg}15`,
              border: `1px solid ${btn.bg}25`,
              color: btn.bg,
            }}
          >
            {btn.icon} {btn.label}
          </button>
        ))}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.7)" }}
          onClick={() => setShowModal(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl p-6"
            style={{
              background: "linear-gradient(160deg, #111128, #0d0d1f)",
              border: "1px solid rgba(255,255,255,0.08)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-display text-lg font-bold mb-4" style={{ color: "rgba(255,255,255,0.9)" }}>
              {STATUS_CONFIG[logType]?.icon} {STATUS_CONFIG[logType]?.label} eintragen
            </h3>

            <div className="flex flex-col gap-3">
              <input
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Firma *"
                className="w-full px-4 py-3 rounded-xl text-sm text-white"
                style={{
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.08)",
                }}
                autoFocus
              />
              <input
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="Position (optional)"
                className="w-full px-4 py-3 rounded-xl text-sm text-white"
                style={{
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.08)",
                }}
              />
              {(logType === "rejected" || logType === "post_interview_rejected") && (
                <textarea
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="Feedback / Grund der Absage (optional)"
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl text-sm text-white resize-none"
                  style={{
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(255,255,255,0.08)",
                  }}
                />
              )}

              <div className="flex gap-2 mt-2">
                <button
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-3 rounded-xl text-sm font-semibold transition-all"
                  style={{
                    background: "rgba(255,255,255,0.04)",
                    color: "rgba(255,255,255,0.5)",
                  }}
                >
                  Abbrechen
                </button>
                <button
                  onClick={handleLog}
                  disabled={!company.trim() || submitting}
                  className="flex-1 py-3 rounded-xl text-sm font-bold text-white transition-all"
                  style={{
                    background: "linear-gradient(135deg, #F59E0B, #EF4444)",
                    opacity: !company.trim() || submitting ? 0.5 : 1,
                  }}
                >
                  {submitting ? "Speichern..." : "Eintragen"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
