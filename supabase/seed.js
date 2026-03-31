// Run with: node supabase/seed.js
// Requires: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env

const { createClient } = require("@supabase/supabase-js");
require("dotenv").config();

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const prompts = [
  {
    title: "Portfolio REST API",
    description: "Baue eine vollständige CRUD-API mit Express.js und PostgreSQL.",
    skills: ["Backend", "Datenbanken", "API Design"],
    difficulty: "Mittel",
    duration: "2 Wochen",
    xp_reward: 120,
    sort_order: 1,
    prompt_text: `Ich bin ein Informatik-Absolvent und suche eine Stelle als Backend-Entwickler. Bitte hilf mir, ein Portfolio-Projekt zu bauen:\n\n**Projekt:** Task-Management REST API\n**Tech-Stack:** Node.js + Express + PostgreSQL + JWT Auth\n\nBitte führe mich Schritt für Schritt durch:\n1. Projektstruktur anlegen (MVC Pattern)\n2. Datenbankschema mit Users, Tasks, Categories\n3. CRUD Endpoints mit Input Validation (Zod)\n4. JWT Authentication + Middleware\n5. Error Handling + HTTP Status Codes\n6. API-Dokumentation mit Swagger/OpenAPI\n7. Unit Tests mit Jest + Supertest\n8. Dockerfile + docker-compose.yml\n9. README mit Screenshots und API-Beispielen\n\nWichtig: Das Projekt soll auf meinem GitHub professionell aussehen und in Bewerbungen als Referenz dienen.`,
  },
  {
    title: "React Dashboard",
    description: "Erstelle ein interaktives Dashboard mit Charts, Filtern und Echtzeit-Daten.",
    skills: ["Frontend", "React", "Data Viz"],
    difficulty: "Schwer",
    duration: "3 Wochen",
    xp_reward: 150,
    sort_order: 2,
    prompt_text: `Ich will mein Frontend-Portfolio stärken. Hilf mir, ein beeindruckendes Dashboard zu bauen:\n\n**Projekt:** Analytics Dashboard mit Echtzeit-Daten\n**Tech-Stack:** Next.js 14 + TypeScript + Tailwind + Recharts + React Query\n\nFühre mich durch:\n1. Next.js App Router Setup mit TypeScript\n2. Layout mit Sidebar-Navigation + Responsive Design\n3. Dashboard-Karten mit KPIs (animierte Zahlen)\n4. Interaktive Charts: Line, Bar, Pie mit Filter-Optionen\n5. Daten-Tabelle mit Sortierung, Suche, Pagination\n6. Dark/Light Mode Toggle\n7. Mock-API mit MSW (Mock Service Worker)\n8. Performance-Optimierung\n9. Deployment auf Vercel + README mit Live-Demo-Link`,
  },
  {
    title: "CI/CD Pipeline",
    description: "Richte GitHub Actions ein mit Tests, Linting und Auto-Deployment.",
    skills: ["DevOps", "Git", "Automation"],
    difficulty: "Einstieg",
    duration: "1 Woche",
    xp_reward: 80,
    sort_order: 3,
    prompt_text: `Ich habe keine DevOps-Erfahrung. Hilf mir, CI/CD in einem Wochenende zu lernen:\n\n**Projekt:** Vollständige CI/CD Pipeline\n**Tools:** GitHub Actions + Docker + Vercel\n\nSchritt für Schritt:\n1. Was ist CI/CD und warum brauche ich das?\n2. GitHub Actions Workflow-Datei von Null aufbauen\n3. Automatische Tests bei jedem Push\n4. Linting + Type-Checking als Pipeline-Step\n5. Docker Image bauen\n6. Auto-Deploy auf Vercel bei Merge auf main\n7. Branch Protection Rules einrichten\n8. Status Badges im README\n9. Bonus: Dependabot + Security Scanning`,
  },
  {
    title: "Fullstack SaaS MVP",
    description: "Zeige, dass du ein komplettes Produkt von 0 auf 1 bauen kannst.",
    skills: ["Fullstack", "Auth", "Payments"],
    difficulty: "Boss-Level",
    duration: "4 Wochen",
    xp_reward: 200,
    sort_order: 4,
    prompt_text: `Ich will zeigen, dass ich ein komplettes Produkt bauen kann:\n\n**Projekt:** Link-Shortener SaaS mit Analytics\n**Tech-Stack:** Next.js 14 + Supabase + Stripe + Tailwind\n\n1. Supabase Setup (Auth, Database, RLS)\n2. User Registration + Login + OAuth\n3. Link-Shortener Kernlogik\n4. Analytics Dashboard\n5. Stripe Integration (Free vs Pro)\n6. Landing Page mit Pricing\n7. Rate Limiting\n8. SEO + Open Graph Tags\n9. Deployment + Custom Domain\n10. Product Hunt Launch Checklist`,
  },
];

async function seed() {
  console.log("Seeding prompt templates...");

  const { error } = await supabase
    .from("prompt_templates")
    .upsert(prompts.map((p) => ({ ...p, is_active: true })), {
      onConflict: "title",
    });

  if (error) {
    console.error("Seed error:", error);
  } else {
    console.log(`Seeded ${prompts.length} prompt templates.`);
  }
}

seed();
