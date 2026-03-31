# 🏟️ BewerbungsArena

**FIFA Ultimate Team meets Job Hunting** — Eine Community-Plattform für Absolventen und Jobsuchende, die sich gegenseitig beim Bewerben motivieren und pushen.

![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)
![Supabase](https://img.shields.io/badge/Supabase-Realtime-3ECF8E?logo=supabase)
![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6?logo=typescript)
![Tailwind](https://img.shields.io/badge/Tailwind-3.4-06B6D4?logo=tailwindcss)

---

## 💡 Das Problem

Absolventen in Deutschland stehen gerade vor einem brutalen Arbeitsmarkt: hunderte Bewerbungen, endlose Absagen, und die Isolation des Solo-Grinds. Bestehende Job-Tools tracken Bewerbungen — aber sie motivieren nicht, und sie bauen keine Community.

## 🎮 Die Lösung

BewerbungsArena gamifiziert den Bewerbungsprozess und baut eine Community, die sich gegenseitig pushed:

- **FIFA-Style Spielerkarten** — Jeder User hat eine Karte mit Stats (Coding, Projekte, Erfahrung, Networking, Resilienz, Interviews). Stats verbessern sich automatisch durch Aktivität.
- **Bewerbungs-Tracker** — Bewerbungen, Absagen, Interviews und Offers loggen. Jede Absage gibt +1 Resilienz und +5 XP.
- **Community Chat** — Realtime-Chat mit Channels (Allgemein, Absagen-Support, Projekt-Hilfe, Erfolge feiern). Reactions, Typing-Indicators, Live-Feed.
- **Skill-Booster Projekte** — Kuratierte, ausführliche Prompts für Portfolio-Projekte, die man in Claude/ChatGPT einfügen und direkt umsetzen kann.
- **Leaderboard** — Wer grinded am härtesten? Streaks, XP, Bewerbungsanzahl.

## 🛠 Tech Stack

| Layer | Technologie |
|-------|------------|
| Frontend | Next.js 14, React 18, TypeScript |
| Styling | Tailwind CSS, Framer Motion |
| Backend | Supabase (PostgreSQL + Auth + Realtime + Storage) |
| State | Zustand |
| Deployment | Vercel / VPS (Hostinger) |

## 📁 Projektstruktur

```
bewerbungs-arena/
├── app/
│   ├── auth/page.tsx          # Login / Signup
│   ├── dashboard/
│   │   ├── layout.tsx         # Dashboard shell + navigation
│   │   └── page.tsx           # Main dashboard (alle Tabs)
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx               # Root redirect
├── components/
│   ├── cards/fut-card.tsx     # FIFA Ultimate Team Karte
│   ├── chat/community-chat.tsx # Realtime Community Chat
│   └── dashboard/
│       ├── app-tracker.tsx    # Bewerbungs-Tracker + Quick-Log
│       ├── community-feed.tsx # Activity Feed
│       ├── leaderboard.tsx    # Leaderboard
│       └── project-prompts.tsx # Skill-Booster Projekt-Prompts
├── lib/
│   ├── store.ts               # Zustand Store
│   ├── supabase-browser.ts    # Client-side Supabase
│   ├── supabase-server.ts     # Server-side Supabase
│   ├── types.ts               # TypeScript Types
│   ├── use-realtime-chat.ts   # Realtime Chat Hook
│   └── utils.ts               # Helpers
├── supabase/
│   ├── schema.sql             # Komplettes DB-Schema + RLS + Triggers
│   └── seed.js                # Prompt-Templates seeden
├── middleware.ts               # Auth Middleware
└── package.json
```

## 🚀 Setup

### 1. Repository klonen

```bash
git clone https://github.com/DEIN-USERNAME/bewerbungs-arena.git
cd bewerbungs-arena
npm install
```

### 2. Supabase Projekt erstellen

1. Erstelle ein neues Projekt auf [supabase.com](https://supabase.com)
2. Kopiere die Projekt-URL und den Anon-Key
3. Erstelle `.env.local`:

```bash
cp .env.example .env.local
# Dann die Werte eintragen
```

### 3. Datenbank einrichten

Gehe in den Supabase SQL-Editor und führe den kompletten Inhalt von `supabase/schema.sql` aus. Das erstellt:
- Alle Tabellen (profiles, applications, chat_messages, etc.)
- Row Level Security Policies
- Realtime-Subscriptions
- Trigger-Funktionen (Auto-Streak, Auto-Activity-Log, Auto-Stat-Boost)
- Leaderboard View

### 4. Prompt-Templates seeden (optional)

```bash
npm run db:seed
```

### 5. Starten

```bash
npm run dev
```

Öffne [http://localhost:3000](http://localhost:3000).

## 🌐 Deployment

### Vercel (empfohlen für Frontend)

```bash
npm i -g vercel
vercel
```

Environment Variables in Vercel Settings eintragen.

### VPS (Hostinger)

```bash
# Auf dem VPS:
git clone https://github.com/DEIN-USERNAME/bewerbungs-arena.git
cd bewerbungs-arena
npm install
npm run build
npm start
```

Für Production empfehle ich PM2:
```bash
npm install -g pm2
pm2 start npm --name "arena" -- start
pm2 save
pm2 startup
```

## 📊 Datenbank-Architektur

### Kernkonzepte

- **Profiles** erweitern Supabase Auth automatisch (Trigger `on_auth_user_created`)
- **Applications** loggen jede Bewerbung mit Status-History
- **Chat** ist vollständig Realtime über Supabase Channels
- **Activities** werden automatisch durch DB-Triggers erstellt
- **Stats** verbessern sich automatisch: Absage = +1 Resilienz, Interview = +3 Interview-Stat, Projekt = +5 Projekt-Stat
- **Streaks** werden bei jeder neuen Bewerbung automatisch berechnet

### Row Level Security

- Profile sind öffentlich lesbar (für Leaderboard + Community)
- Bewerbungen und Projekte sind nur für den eigenen User sichtbar
- Chat-Nachrichten sind öffentlich lesbar, nur eigene schreibbar
- Activities sind öffentlich lesbar (Community Feed)

## 🤝 Contributing

PRs sind willkommen! Besonders gesucht:
- Neue Prompt-Templates für verschiedene Berufsfelder
- Mobile Optimierungen
- i18n (Englisch, Türkisch, etc.)
- OAuth-Provider (Google, GitHub)
- Absage-Email-Parser (KI-basiert)

## 📄 License

MIT

---

**Gebaut mit Frustration, Koffein und dem Glauben, dass Absagen nur Daten sind — kein Urteil.**
