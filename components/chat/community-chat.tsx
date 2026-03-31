"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRealtimeChat } from "@/lib/use-realtime-chat";
import { CHANNELS, QUICK_REACTIONS, formatRelativeTime } from "@/lib/utils";

interface CommunityChatProps {
  userId: string | null;
  username: string;
}

export function CommunityChat({ userId, username }: CommunityChatProps) {
  const [activeChannel, setActiveChannel] = useState("allgemein");
  const [input, setInput] = useState("");
  const [showReactionPicker, setShowReactionPicker] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const {
    messages,
    loading,
    typingUsers,
    sendMessage,
    toggleReaction,
    broadcastTyping,
  } = useRealtimeChat({
    channel: activeChannel,
    userId,
  });

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;
    await sendMessage(input);
    setInput("");
    inputRef.current?.focus();
  };

  const handleInputChange = (value: string) => {
    setInput(value);
    broadcastTyping(username);
  };

  return (
    <div className="rounded-2xl border overflow-hidden"
      style={{ background: "rgba(255,255,255,0.02)", borderColor: "rgba(255,255,255,0.06)" }}>

      {/* Channel tabs */}
      <div className="flex gap-0.5 px-2 pt-2 overflow-x-auto"
        style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
        {CHANNELS.map((ch) => (
          <button
            key={ch.id}
            onClick={() => setActiveChannel(ch.id)}
            className="px-3.5 py-2 font-body text-xs font-semibold whitespace-nowrap flex items-center gap-1.5 transition-all"
            style={{
              borderRadius: "10px 10px 0 0",
              background: activeChannel === ch.id ? "rgba(245,158,11,0.1)" : "transparent",
              color: activeChannel === ch.id ? "#F59E0B" : "rgba(255,255,255,0.35)",
            }}
          >
            <span className="text-xs">{ch.icon}</span> {ch.label}
          </button>
        ))}
      </div>

      {/* Messages area */}
      <div className="flex flex-col gap-1.5 overflow-y-auto p-3.5" style={{ height: 380 }}>
        {loading ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-xs" style={{ color: "rgba(255,255,255,0.3)" }}>
              Nachrichten laden...
            </div>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-2">
            <div className="text-2xl">💬</div>
            <div className="text-xs" style={{ color: "rgba(255,255,255,0.3)" }}>
              Noch keine Nachrichten in #{activeChannel}
            </div>
            <div className="text-xs" style={{ color: "rgba(255,255,255,0.2)" }}>
              Sei die erste Person, die etwas schreibt!
            </div>
          </div>
        ) : (
          <>
            <div className="text-center py-2 text-xs font-medium"
              style={{ color: "rgba(255,255,255,0.2)" }}>
              — Heute —
            </div>

            <AnimatePresence>
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex gap-2.5 items-start p-2.5 rounded-xl"
                  style={{
                    background: msg.user_id === userId ? "rgba(99,102,241,0.06)" : "transparent",
                  }}
                >
                  {/* Avatar */}
                  <div
                    className="w-8 h-8 rounded-lg flex-shrink-0 flex items-center justify-center text-xs font-display font-bold text-white"
                    style={{
                      background: `linear-gradient(135deg, ${msg.profiles?.card_color1 || "#666"}CC, ${msg.profiles?.card_color1 || "#666"})`,
                    }}
                  >
                    {msg.profiles?.display_name?.[0] || "?"}
                  </div>

                  <div className="flex-1 min-w-0">
                    {/* Name + time */}
                    <div className="flex items-baseline gap-2 mb-0.5">
                      <span
                        className="text-xs font-display font-bold"
                        style={{ color: msg.profiles?.card_color1 || "#999" }}
                      >
                        {msg.profiles?.display_name || "Anonym"}
                      </span>
                      {msg.user_id === userId && (
                        <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded"
                          style={{ background: "rgba(99,102,241,0.15)", color: "#A78BFA" }}>
                          DU
                        </span>
                      )}
                      <span className="text-[10px]" style={{ color: "rgba(255,255,255,0.2)" }}>
                        {formatRelativeTime(msg.created_at)}
                      </span>
                    </div>

                    {/* Message text */}
                    <div className="text-[13px] leading-relaxed break-words"
                      style={{ color: "rgba(255,255,255,0.75)" }}>
                      {msg.content}
                    </div>

                    {/* Reactions */}
                    {Object.keys(msg.aggregated_reactions || {}).length > 0 && (
                      <div className="flex gap-1 mt-1.5 flex-wrap">
                        {Object.entries(msg.aggregated_reactions).map(([emoji, data]) => (
                          <button
                            key={emoji}
                            onClick={() => toggleReaction(msg.id, emoji)}
                            className="flex items-center gap-1 px-1.5 py-0.5 rounded-lg text-xs transition-all"
                            style={{
                              background: data.user_reacted
                                ? "rgba(245,158,11,0.15)"
                                : "rgba(255,255,255,0.04)",
                              border: `1px solid ${data.user_reacted ? "rgba(245,158,11,0.25)" : "rgba(255,255,255,0.06)"}`,
                              color: "rgba(255,255,255,0.6)",
                            }}
                          >
                            <span>{emoji}</span>
                            <span className="text-[10px] font-display font-semibold">
                              {data.count}
                            </span>
                          </button>
                        ))}

                        {/* Add reaction */}
                        <div className="relative">
                          <button
                            onClick={() => setShowReactionPicker(
                              showReactionPicker === msg.id ? null : msg.id
                            )}
                            className="px-1.5 py-0.5 rounded-lg text-[11px] transition-all hover:bg-white/5"
                            style={{
                              background: "rgba(255,255,255,0.03)",
                              border: "1px solid rgba(255,255,255,0.06)",
                              color: "rgba(255,255,255,0.2)",
                            }}
                          >
                            +
                          </button>

                          {showReactionPicker === msg.id && (
                            <div className="absolute bottom-full left-0 mb-1 flex gap-0.5 p-1.5 rounded-xl z-10"
                              style={{
                                background: "rgba(20,20,40,0.95)",
                                border: "1px solid rgba(255,255,255,0.1)",
                              }}>
                              {QUICK_REACTIONS.map((e) => (
                                <button
                                  key={e}
                                  onClick={() => {
                                    toggleReaction(msg.id, e);
                                    setShowReactionPicker(null);
                                  }}
                                  className="text-base p-1 rounded hover:bg-white/10 transition-all"
                                >
                                  {e}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Typing indicator */}
            {typingUsers.length > 0 && (
              <div className="flex items-center gap-2.5 px-2.5 animate-slide-in">
                <div className="flex gap-1 items-center">
                  <span className="text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>
                    {typingUsers.join(", ")} tippt
                  </span>
                  <span className="flex gap-0.5">
                    {[0, 1, 2].map((i) => (
                      <span
                        key={i}
                        className="w-1 h-1 rounded-full"
                        style={{
                          background: "rgba(255,255,255,0.3)",
                          animation: `typingBounce 1.2s infinite ${i * 0.2}s`,
                        }}
                      />
                    ))}
                  </span>
                </div>
              </div>
            )}

            <div ref={chatEndRef} />
          </>
        )}
      </div>

      {/* Input area */}
      <div className="p-3.5 pt-2.5" style={{
        borderTop: "1px solid rgba(255,255,255,0.04)",
        background: "rgba(0,0,0,0.15)",
      }}>
        <div className="flex gap-2">
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => handleInputChange(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder={`Nachricht an #${activeChannel} ...`}
            className="flex-1 px-3.5 py-2.5 rounded-xl text-[13px] font-body text-white transition-colors"
            style={{
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.08)",
            }}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim()}
            className="px-4 py-2.5 rounded-xl font-body font-bold text-[13px] transition-all"
            style={{
              background: input.trim()
                ? "linear-gradient(135deg, #F59E0B, #EF4444)"
                : "rgba(255,255,255,0.04)",
              color: input.trim() ? "#fff" : "rgba(255,255,255,0.2)",
              boxShadow: input.trim() ? "0 4px 12px rgba(245,158,11,0.25)" : "none",
            }}
          >
            Senden
          </button>
        </div>
        <div className="flex gap-2 mt-2 text-[11px]" style={{ color: "rgba(255,255,255,0.2)" }}>
          <span>Enter zum Senden</span>
        </div>
      </div>
    </div>
  );
}
