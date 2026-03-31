"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { createClient } from "@/lib/supabase-browser";
import type { ChatMessage, ChatReaction } from "@/lib/types";
import type { RealtimeChannel } from "@supabase/supabase-js";

interface UseRealtimeChatOptions {
  channel: string;
  userId: string | null;
  limit?: number;
}

interface MessageWithProfile extends ChatMessage {
  profiles: {
    username: string;
    display_name: string;
    card_color1: string;
    badge: string;
  };
  aggregated_reactions: Record<string, { count: number; user_reacted: boolean }>;
}

export function useRealtimeChat({ channel, userId, limit = 50 }: UseRealtimeChatOptions) {
  const [messages, setMessages] = useState<MessageWithProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const supabase = createClient();
  const realtimeChannel = useRef<RealtimeChannel | null>(null);
  const typingTimeout = useRef<NodeJS.Timeout | null>(null);

  // Fetch initial messages
  const fetchMessages = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("chat_messages")
      .select(
        `
        *,
        profiles:user_id (username, display_name, card_color1, badge)
      `
      )
      .eq("channel", channel)
      .order("created_at", { ascending: true })
      .limit(limit);

    if (!error && data) {
      // Fetch reactions for these messages
      const messageIds = data.map((m) => m.id);
      const { data: reactions } = await supabase
        .from("chat_reactions")
        .select("*")
        .in("message_id", messageIds);

      const messagesWithReactions = data.map((msg) => {
        const msgReactions = (reactions || []).filter(
          (r) => r.message_id === msg.id
        );
        const aggregated: Record<string, { count: number; user_reacted: boolean }> = {};
        msgReactions.forEach((r) => {
          if (!aggregated[r.emoji]) {
            aggregated[r.emoji] = { count: 0, user_reacted: false };
          }
          aggregated[r.emoji].count++;
          if (r.user_id === userId) aggregated[r.emoji].user_reacted = true;
        });
        return { ...msg, aggregated_reactions: aggregated } as MessageWithProfile;
      });

      setMessages(messagesWithReactions);
    }
    setLoading(false);
  }, [channel, limit, userId]);

  // Subscribe to realtime changes
  useEffect(() => {
    fetchMessages();

    realtimeChannel.current = supabase
      .channel(`chat:${channel}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "chat_messages",
          filter: `channel=eq.${channel}`,
        },
        async (payload) => {
          // Fetch the full message with profile
          const { data } = await supabase
            .from("chat_messages")
            .select("*, profiles:user_id (username, display_name, card_color1, badge)")
            .eq("id", payload.new.id)
            .single();

          if (data) {
            setMessages((prev) => [
              ...prev,
              { ...data, aggregated_reactions: {} } as MessageWithProfile,
            ]);
          }
        }
      )
      .on("presence", { event: "sync" }, () => {
        const state = realtimeChannel.current?.presenceState() || {};
        const typing = Object.values(state)
          .flat()
          .filter((p: any) => p.is_typing && p.user_id !== userId)
          .map((p: any) => p.username);
        setTypingUsers(typing);
      })
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED" && userId) {
          await realtimeChannel.current?.track({
            user_id: userId,
            username: "",
            is_typing: false,
          });
        }
      });

    return () => {
      realtimeChannel.current?.unsubscribe();
    };
  }, [channel, userId]);

  // Send message
  const sendMessage = useCallback(
    async (content: string) => {
      if (!userId || !content.trim()) return;

      const { error } = await supabase.from("chat_messages").insert({
        user_id: userId,
        channel,
        content: content.trim(),
      });

      if (error) console.error("Failed to send message:", error);
    },
    [userId, channel]
  );

  // Toggle reaction
  const toggleReaction = useCallback(
    async (messageId: string, emoji: string) => {
      if (!userId) return;

      // Check if user already reacted with this emoji
      const { data: existing } = await supabase
        .from("chat_reactions")
        .select("id")
        .eq("message_id", messageId)
        .eq("user_id", userId)
        .eq("emoji", emoji)
        .single();

      if (existing) {
        await supabase.from("chat_reactions").delete().eq("id", existing.id);
        setMessages((prev) =>
          prev.map((m) => {
            if (m.id !== messageId) return m;
            const r = { ...m.aggregated_reactions };
            if (r[emoji]) {
              r[emoji] = { count: r[emoji].count - 1, user_reacted: false };
              if (r[emoji].count <= 0) delete r[emoji];
            }
            return { ...m, aggregated_reactions: r };
          })
        );
      } else {
        await supabase.from("chat_reactions").insert({
          message_id: messageId,
          user_id: userId,
          emoji,
        });
        setMessages((prev) =>
          prev.map((m) => {
            if (m.id !== messageId) return m;
            const r = { ...m.aggregated_reactions };
            r[emoji] = {
              count: (r[emoji]?.count || 0) + 1,
              user_reacted: true,
            };
            return { ...m, aggregated_reactions: r };
          })
        );
      }
    },
    [userId]
  );

  // Broadcast typing status
  const broadcastTyping = useCallback(
    async (username: string) => {
      if (!realtimeChannel.current || !userId) return;
      await realtimeChannel.current.track({
        user_id: userId,
        username,
        is_typing: true,
      });

      if (typingTimeout.current) clearTimeout(typingTimeout.current);
      typingTimeout.current = setTimeout(async () => {
        await realtimeChannel.current?.track({
          user_id: userId,
          username,
          is_typing: false,
        });
      }, 2000);
    },
    [userId]
  );

  return {
    messages,
    loading,
    typingUsers,
    sendMessage,
    toggleReaction,
    broadcastTyping,
  };
}
