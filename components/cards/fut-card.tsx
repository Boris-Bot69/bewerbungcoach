"use client";

import { motion } from "framer-motion";
import { STAT_LABELS, getStatColor, getRatingTier } from "@/lib/utils";
import type { CardStats } from "@/lib/types";

interface FUTCardProps {
  name: string;
  role: string;
  university: string;
  flag: string;
  badge: string;
  overall: number;
  stats: CardStats;
  color1: string;
  color2: string;
  accent: string;
  isUser?: boolean;
  size?: "large" | "small";
  glowing?: boolean;
  onClick?: () => void;
}

export function FUTCard({
  name, role, university, flag, badge, overall, stats,
  color1, color2, accent, isUser, size = "large", glowing, onClick,
}: FUTCardProps) {
  const isLarge = size === "large";
  const tier = getRatingTier(overall);

  return (
    <motion.div
      className="fut-card"
      onClick={onClick}
      whileHover={onClick ? { y: -4, scale: 1.02 } : undefined}
      whileTap={onClick ? { scale: 0.98 } : undefined}
      style={{
        width: isLarge ? 260 : 180,
        height: isLarge ? 370 : 250,
        borderRadius: isLarge ? 20 : 14,
        background: `linear-gradient(145deg, ${color1}, ${color2})`,
        position: "relative",
        cursor: onClick ? "pointer" : "default",
        boxShadow: glowing
          ? `0 0 30px ${color1}80, 0 8px 32px rgba(0,0,0,0.4)`
          : "0 8px 32px rgba(0,0,0,0.3)",
        overflow: "hidden",
        flexShrink: 0,
        border: `1px solid ${accent}40`,
      }}
    >
      {/* Shine overlay */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "linear-gradient(135deg, rgba(255,255,255,0.15) 0%, transparent 50%, rgba(255,255,255,0.05) 100%)",
          borderRadius: "inherit",
        }}
      />

      {/* Top: Rating + Flag */}
      <div
        className="flex justify-between items-start"
        style={{ padding: isLarge ? "16px 18px 0" : "10px 12px 0" }}
      >
        <div>
          <div
            className="font-display font-extrabold leading-none"
            style={{
              fontSize: isLarge ? 42 : 28,
              color: tier.color,
              textShadow: "0 2px 8px rgba(0,0,0,0.3)",
            }}
          >
            {overall}
          </div>
          <div
            className="font-semibold"
            style={{
              fontSize: isLarge ? 12 : 10,
              color: "rgba(255,255,255,0.7)",
              letterSpacing: "0.05em",
              marginTop: 2,
            }}
          >
            {role}
          </div>
        </div>
        <div className="text-right">
          <div style={{ fontSize: isLarge ? 22 : 16 }}>{flag}</div>
          <div
            style={{
              fontSize: isLarge ? 10 : 8,
              color: "rgba(255,255,255,0.5)",
              marginTop: 2,
            }}
          >
            {university}
          </div>
        </div>
      </div>

      {/* Avatar circle */}
      <div
        className="flex justify-center items-center"
        style={{ height: isLarge ? 80 : 50, marginTop: isLarge ? 8 : 4 }}
      >
        <div
          className="rounded-full flex items-center justify-center font-display font-extrabold text-white"
          style={{
            width: isLarge ? 64 : 42,
            height: isLarge ? 64 : 42,
            background: `linear-gradient(135deg, ${accent}40, ${accent}20)`,
            border: `2px solid ${accent}60`,
            fontSize: isLarge ? 28 : 18,
            textShadow: "0 1px 4px rgba(0,0,0,0.3)",
          }}
        >
          {name[0]}
        </div>
      </div>

      {/* Name + Badge */}
      <div className="text-center" style={{ padding: "0 12px" }}>
        <div
          className="font-display font-bold text-white"
          style={{
            fontSize: isLarge ? 20 : 14,
            textShadow: "0 1px 4px rgba(0,0,0,0.3)",
          }}
        >
          {name}
        </div>
        <div
          className="inline-block mt-1 font-semibold uppercase"
          style={{
            background: "rgba(0,0,0,0.25)",
            borderRadius: 6,
            padding: "2px 8px",
            fontSize: isLarge ? 10 : 8,
            color: accent,
            letterSpacing: "0.08em",
          }}
        >
          {badge}
          {isUser && " • DU"}
        </div>
      </div>

      {/* Stats bars */}
      <div
        style={{
          margin: isLarge ? "12px 16px 0" : "8px 10px 0",
          background: "rgba(0,0,0,0.2)",
          borderRadius: isLarge ? 12 : 8,
          padding: isLarge ? "10px 12px" : "6px 8px",
        }}
      >
        {Object.entries(stats).map(([key, val]) => {
          const barColor = getStatColor(val);
          return (
            <div
              key={key}
              className="flex items-center"
              style={{ gap: isLarge ? 6 : 4, marginBottom: isLarge ? 4 : 2 }}
            >
              <span
                className="font-display font-semibold"
                style={{
                  fontSize: isLarge ? 10 : 8,
                  color: "rgba(255,255,255,0.5)",
                  width: isLarge ? 28 : 22,
                }}
              >
                {STAT_LABELS[key] || key.slice(0, 3).toUpperCase()}
              </span>
              <div
                className="flex-1 rounded-full overflow-hidden"
                style={{
                  height: isLarge ? 6 : 4,
                  background: "rgba(255,255,255,0.1)",
                }}
              >
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${val}%` }}
                  transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
                  className="h-full rounded-full"
                  style={{ background: barColor }}
                />
              </div>
              <span
                className="font-display font-semibold text-right"
                style={{
                  fontSize: isLarge ? 10 : 8,
                  color: "rgba(255,255,255,0.8)",
                  width: isLarge ? 22 : 18,
                }}
              >
                {val}
              </span>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
