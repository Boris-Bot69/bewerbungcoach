"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase-browser";
import type { PromptTemplate } from "@/lib/types";

// Fallback prompts if DB is empty
const FALLBACK_PROMPTS: Omit<PromptTemplate, "id" | "created_at" | "is_active" | "sort_order">[] = [
  {
    title: "Portfolio REST API",
    description: "Baue eine vollständige CRUD-API mit Express.js und PostgreSQL. Implementiere Auth, Validation und Error Handling.",
    skills: ["Backend", "Datenbanken", "API Design"],
    difficulty: "Mittel",
    duration: "2 Wochen",
    xp_reward: 120,
    prompt_text: `Ich bin ein Informatik-Absolvent und suche eine Stelle als Backend-Entwickler. Bitte hilf mir, ein Portfolio-Projekt zu bauen:

**Projekt:** Task-Management REST API
**Tech-Stack:** Node.js + Express + PostgreSQL + JWT Auth

Bitte führe mich Schritt für Schritt durch:
1. Projektstruktur anlegen (MVC Pattern)
2. Datenbankschema mit Users, Tasks, Categories
3. CRUD Endpoints mit Input Validation (Zod)
4. JWT Authentication + Middleware
5. Error Handling + HTTP Status Codes
6. API-Dokumentation mit Swagger/OpenAPI
7. Unit Tests mit Jest + Supertest
8. Dockerfile + docker-compose.yml
9. README mit Screenshots und API-Beispielen

Wichtig: Das Projekt soll auf meinem GitHub professionell aussehen und in Bewerbungen als Referenz dienen. Erkläre mir bei jedem Schritt, WARUM wir es so machen — nicht nur WIE.`,
  },
  {
    title: "React Dashboard",
    description: "Erstelle ein interaktives Dashboard mit Charts, Filtern und WebSocket-Updates.",
    skills: ["Frontend", "React", "Data Viz"],
    difficulty: "Schwer",
    duration: "3 Wochen",
    xp_reward: 150,
    prompt_text: `Ich will mein Frontend-Portfolio stärken. Hilf mir, ein beeindruckendes Dashboard zu bauen:

**Projekt:** Analytics Dashboard mit Echtzeit-Daten
**Tech-Stack:** Next.js 14 + TypeScript + Tailwind + Recharts + React Query

Führe mich durch:
1. Next.js App Router Setup mit TypeScript
2. Layout mit Sidebar-Navigation + Responsive Design
3. Dashboard-Karten mit KPIs (animierte Zahlen)
4. Interaktive Charts: Line, Bar, Pie mit Filter-Optionen
5. Daten-Tabelle mit Sortierung, Suche, Pagination
6. Dark/Light Mode Toggle
7. Mock-API mit MSW (Mock Service Worker)
8. Performance-Optimierung (React.memo, useMemo, lazy loading)
9. Deployment auf Vercel + README mit Live-Demo-Link

Ziel: Ein Recruiter soll die Live-Demo öffnen und sofort denken "Die Person kann Frontend."`,
  },
  {
    title: "CI/CD Pipeline",
    description: "Richte GitHub Actions ein mit automatischen Tests, Linting und Deployment auf Vercel.",
    skills: ["DevOps", "Git", "Automation"],
    difficulty: "Einstieg",
    duration: "1 Woche",
    xp_reward: 80,
    prompt_text: `Ich habe keine DevOps-Erfahrung, aber viele Stellenanzeigen verlangen CI/CD Kenntnisse. Hilf mir, das in einem Wochenende zu lernen:

**Projekt:** Vollständige CI/CD Pipeline für ein bestehendes Projekt
**Tools:** GitHub Actions + Docker + Vercel/Railway

Schritt für Schritt:
1. Was ist CI/CD und warum brauche ich das? (Einfach erklärt)
2. GitHub Actions Workflow-Datei von Null aufbauen
3. Automatische Tests bei jedem Push (Jest/Vitest)
4. Linting + Type-Checking als Pipeline-Step
5. Docker Image bauen + auf Docker Hub pushen
6. Auto-Deploy auf Vercel bei Merge auf main
7. Branch Protection Rules einrichten
8. Status Badges im README einbinden
9. Bonus: Dependabot + Security Scanning

Am Ende will ich in einem Bewerbungsgespräch sagen können: "Ja, ich habe CI/CD Pipelines aufgesetzt — hier ist mein Repo."`,
  },
  {
    title: "Fullstack SaaS MVP",
    description: "Zeige, dass du ein komplettes Produkt von 0 auf 1 bauen kannst.",
    skills: ["Fullstack", "Auth", "Payments"],
    difficulty: "Boss-Level",
    duration: "4 Wochen",
    xp_reward: 200,
    prompt_text: `Ich will zeigen, dass ich ein komplettes Produkt von 0 auf 1 bauen kann. Hilf mir bei einem Mini-SaaS:

**Projekt:** Link-Shortener SaaS mit Analytics
**Tech-Stack:** Next.js 14 + Supabase + Stripe + Tailwind

Komplett durchführen:
1. Supabase Setup (Auth, Database, Row Level Security)
2. User Registration + Login + OAuth (Google/GitHub)
3. Link-Shortener Kernlogik (Erstellen, Redirect, Click-Tracking)
4. Analytics Dashboard (Clicks über Zeit, Geo-Daten, Referrer)
5. Stripe Integration (Free Tier vs Pro mit mehr Links)
6. Landing Page mit Pricing-Tabelle
7. Rate Limiting + Abuse Protection
8. SEO + Open Graph Tags
9. Deployment + Custom Domain Setup
10. Product Hunt Launch Checklist

Das Projekt soll nicht nur technisch gut sein, sondern wie ein ECHTES Produkt aussehen.`,
  },
];

export function ProjectPrompts() {
  const [prompts, setPrompts] = useState<typeof FALLBACK_PROMPTS>([]);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [expandedIdx, setExpandedIdx] = useState<number | null>(null);
  const supabase = createClient();

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase
        .from("prompt_templates")
        .select("*")
        .eq("is_active", true)
        .order("sort_order");

      if (data && data.length > 0) {
        setPrompts(data);
      } else {
        setPrompts(FALLBACK_PROMPTS);
      }
    };
    fetch();
  }, []);

  const copyPrompt = (idx: number) => {
    const p = prompts[idx];
    if (navigator.clipboard) {
      navigator.clipboard.writeText(p.prompt_text);
    }
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2500);
  };

  return (
    <div className="flex flex-col gap-4">
      <div>
        <div className="font-display text-base font-bold" style={{ color: "rgba(255,255,255,0.9)" }}>
          Skill-Booster Projekte
        </div>
        <div className="text-xs mt-1" style={{ color: "rgba(255,255,255,0.4)" }}>
          Ausführliche Prompts — kopieren, in Claude/ChatGPT einfügen, Portfolio aufbauen.
        </div>
      </div>

      {prompts.map((prompt, i) => (
        <div key={i} className="rounded-2xl p-5" style={{
          background: "rgba(255,255,255,0.02)",
          border: "1px solid rgba(255,255,255,0.06)",
        }}>
          <div className="flex justify-between items-start mb-2.5">
            <div>
              <div className="font-display text-[15px] font-bold"
                style={{ color: "rgba(255,255,255,0.9)" }}>
                {prompt.title}
              </div>
              <div className="flex gap-1.5 mt-1.5 flex-wrap">
                {prompt.skills.map((s, j) => (
                  <span key={j} className="px-2 py-0.5 rounded-md text-[10px] font-semibold"
                    style={{ background: "rgba(99,102,241,0.1)", color: "#A78BFA" }}>
                    {s}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex flex-col items-end gap-1">
              <span className="px-2 py-0.5 rounded-md text-[10px] font-display font-bold"
                style={{ background: "rgba(34,197,94,0.1)", color: "#22C55E" }}>
                +{prompt.xp_reward} XP
              </span>
              <span className="text-[10px]" style={{ color: "rgba(255,255,255,0.35)" }}>
                {prompt.difficulty} • {prompt.duration}
              </span>
            </div>
          </div>

          {prompt.description && (
            <p className="text-xs mb-3 leading-relaxed" style={{ color: "rgba(255,255,255,0.5)" }}>
              {prompt.description}
            </p>
          )}

          {/* Prompt preview / expanded */}
          <div
            className="rounded-[10px] p-3.5 mt-2.5 relative cursor-pointer"
            style={{
              background: "rgba(0,0,0,0.2)",
              maxHeight: expandedIdx === i ? "none" : 120,
              overflow: "hidden",
            }}
            onClick={() => setExpandedIdx(expandedIdx === i ? null : i)}
          >
            <pre className="text-[11px] m-0 whitespace-pre-wrap leading-relaxed"
              style={{
                color: "rgba(255,255,255,0.5)",
                fontFamily: "'Space Grotesk', monospace",
              }}>
              {prompt.prompt_text}
            </pre>
            {expandedIdx !== i && (
              <div className="absolute bottom-0 left-0 right-0 h-10"
                style={{ background: "linear-gradient(transparent, rgba(0,0,0,0.3))" }}>
                <div className="absolute bottom-2 left-0 right-0 text-center text-[10px]"
                  style={{ color: "rgba(255,255,255,0.3)" }}>
                  Klick zum Aufklappen
                </div>
              </div>
            )}
          </div>

          <button
            onClick={() => copyPrompt(i)}
            className="w-full mt-2.5 py-2.5 px-4 rounded-[10px] text-[13px] font-body font-semibold transition-all"
            style={{
              background: copiedIdx === i
                ? "rgba(34,197,94,0.15)"
                : "linear-gradient(135deg, #6366F1, #8B5CF6)",
              color: copiedIdx === i ? "#22C55E" : "#fff",
              boxShadow: copiedIdx === i ? "none" : "0 4px 16px rgba(99,102,241,0.25)",
            }}
          >
            {copiedIdx === i ? "✓ Prompt kopiert — jetzt bauen!" : "Prompt kopieren & Projekt starten"}
          </button>
        </div>
      ))}
    </div>
  );
}
