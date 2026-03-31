"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase-browser";
import { useRouter } from "next/navigation";

export default function AuthPage() {
  const [mode, setMode] = useState<"login" | "signup">("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const supabase = createClient();

  const handleSubmit = async () => {
    setLoading(true);
    setError("");

    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { username, display_name: displayName || username },
          },
        });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
      }
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "Etwas ist schiefgelaufen");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4"
            style={{
              background: "linear-gradient(135deg, #F59E0B, #EF4444)",
              boxShadow: "0 8px 32px rgba(245,158,11,0.3)",
            }}>
            <span className="font-display text-2xl font-extrabold text-white">BA</span>
          </div>
          <h1 className="font-display text-3xl font-extrabold">
            Bewerbungs<span style={{ color: "#F59E0B" }}>Arena</span>
          </h1>
          <p className="text-sm mt-2" style={{ color: "rgba(255,255,255,0.4)" }}>
            Gemeinsam grinden. Gemeinsam landen.
          </p>
        </div>

        {/* Form card */}
        <div className="rounded-2xl p-6" style={{
          background: "rgba(255,255,255,0.03)",
          border: "1px solid rgba(255,255,255,0.06)",
        }}>
          {/* Tab toggle */}
          <div className="flex gap-1 p-1 rounded-xl mb-6" style={{ background: "rgba(255,255,255,0.03)" }}>
            {(["signup", "login"] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className="flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all"
                style={{
                  background: mode === m ? "rgba(245,158,11,0.12)" : "transparent",
                  color: mode === m ? "#F59E0B" : "rgba(255,255,255,0.35)",
                }}
              >
                {m === "signup" ? "Registrieren" : "Einloggen"}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-3">
            {mode === "signup" && (
              <>
                <input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Username"
                  className="w-full px-4 py-3 rounded-xl text-sm text-white"
                  style={{
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(255,255,255,0.08)",
                  }}
                />
                <input
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Anzeigename (für deine Karte)"
                  className="w-full px-4 py-3 rounded-xl text-sm text-white"
                  style={{
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(255,255,255,0.08)",
                  }}
                />
              </>
            )}
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              placeholder="E-Mail"
              className="w-full px-4 py-3 rounded-xl text-sm text-white"
              style={{
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.08)",
              }}
            />
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              placeholder="Passwort"
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
              className="w-full px-4 py-3 rounded-xl text-sm text-white"
              style={{
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.08)",
              }}
            />

            {error && (
              <div className="text-xs text-red-400 px-1">{error}</div>
            )}

            <button
              onClick={handleSubmit}
              disabled={loading}
              className="w-full py-3 rounded-xl text-sm font-bold text-white transition-all mt-2"
              style={{
                background: "linear-gradient(135deg, #F59E0B, #EF4444)",
                boxShadow: "0 4px 16px rgba(245,158,11,0.25)",
                opacity: loading ? 0.7 : 1,
              }}
            >
              {loading
                ? "Moment..."
                : mode === "signup"
                  ? "Account erstellen & grinden"
                  : "Einloggen"
              }
            </button>
          </div>
        </div>

        <p className="text-center text-xs mt-6" style={{ color: "rgba(255,255,255,0.2)" }}>
          Jede Bewerbung zählt. Jede Absage macht dich stärker.
        </p>
      </div>
    </div>
  );
}
