# DayFold — Daily & Monthly Productivity Tracker

DayFold is a calm, installable **PWA** for building habits, planning tasks, taking notes and hitting goals — with a built-in **Fitness Plan** (Mon–Sat workout split + Indian high-protein diet guide). Everything you create syncs privately to your own account via **Supabase**.

---

## ✨ Features

| Area | What it does |
|---|---|
| **Dashboard** | Today's habits, due tasks, streaks and quick stats at a glance |
| **Monthly Tracker** | GitHub-style grid to check habits off for every day of the month |
| **Tasks** | Priorities, categories, reminders (in-app / WhatsApp / SMS / email / browser), repeating tasks |
| **Calendar** | Month view of tasks, notes and habit activity; click a day to inspect it |
| **Notes** | General, daily and monthly notes with pinning and archiving |
| **Goals** | Monthly day-target goals, optionally linked to a habit, with progress bars |
| **Fitness Plan** | Animated Mon–Sat workout split (push / pull / legs / core / upper / HIIT + Sunday rest) and an Indian high-protein diet guide per meal |
| **Analytics** | Completion trends, best streaks and monthly comparisons |
| **Onboarding** | Guided setup: pick focus areas → first habits → monthly goals → reminder channels |
| **PWA** | Installable, offline-friendly shell, theme-aware (light / dark / system) |

---

## 🧱 Tech Stack

- **React 19 + TypeScript** — UI
- **Vite 6** — dev server & build
- **Supabase** — Postgres database, Auth (email + Google OAuth), Row Level Security
- **Custom hash router** (`#/dashboard`, `#/tasks`, …) — no router dependency
- **Context + useReducer** store — one global app state, auto-persisted
- **lucide-react** icons, hand-written CSS design system (no Tailwind)

---

## ⚙️ How It Works

### Architecture at a glance

```
┌──────────────────────────── Browser ────────────────────────────┐
│                                                                  │
│  App.tsx ── AuthProvider (Supabase session)                      │
│     │                                                            │
│     ├── StoreProvider (useReducer)                               │
│     │      │                                                     │
│     │      ├─ hydrate: SELECT state FROM user_state              │
│     │      └─ save: debounced UPSERT (500 ms) on every change    │
│     │                                                            │
│     ├── Router (hash-based) ── pages/*                           │
│     └── Toasts · Modals · QuickAdd · Notifications               │
│                                                                  │
└──────────────────────────────┬───────────────────────────────────┘
                               │ anon key + RLS
                        ┌──────▼───────┐
                        │   Supabase   │
                        │  auth.users  │
                        │  user_state  │  (one JSONB row per user)
                        └──────────────┘
```

1. **Sign in / sign up** — `AuthProvider` wraps the app and tracks the Supabase session. New users go through onboarding.
2. **State lives in one reducer** — habits, entries, tasks, notes, goals, reminders, notifications and settings are plain objects in a single `AppState` (`src/store/types.ts`).
3. **Auto-sync** — every state change is debounced (500 ms) and upserted into the `user_state` table as one JSONB document. Adding new features needs **no migration** — they ride along inside the blob.
4. **Row Level Security** — the database guarantees each signed-in user can only ever read/write their own row. The anon key in the browser is public by design.
5. **Routing** — a tiny hash router maps URLs to page components; unauthenticated users always land on the login screen.

### Data model (`supabase/migrations/0001_user_state.sql`)

```sql
user_state (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  state      jsonb not null default '{}',
  updated_at timestamptz not null default now()
)
-- RLS enabled: select/insert/update/delete restricted to auth.uid() = user_id
-- A trigger seeds an empty row for every new auth.users insert.
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- A free [Supabase](https://supabase.com) project

### 1. Install

```bash
git clone <your-repo-url>
cd DayFold
npm install
```

### 2. Configure Supabase

In your Supabase dashboard:

1. Copy your **Project URL** and **anon public key** (Settings → API).
2. Run the migration in the SQL editor (or `supabase db push`): [`supabase/migrations/0001_user_state.sql`](supabase/migrations/0001_user_state.sql).
3. *(Optional)* Enable the **Google provider** under Authentication → Providers for one-click sign-in.

### 3. Environment variables

```bash
cp .env.example .env
```

```dotenv
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

> The anon key is safe to ship to the client — all data access is protected by RLS. Never put the `service_role` key in the frontend.

### 4. Run

```bash
npm run dev        # http://localhost:5173
```

---

## 📜 Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Type-check + production build (injects CSP) |
| `npm run preview` | Preview the production build locally |
| `npm run typecheck` | TypeScript only |

---

## 🔒 Security

- **Row Level Security** on all tables — users can only touch their own data, even with a leaked anon key.
- **Content-Security-Policy** injected into the production HTML at build time (`server/csp.ts`): `default-src 'self'`, no inline scripts, `connect-src` locked to the exact Supabase origin.
- **Security headers** via `vercel.json`: HSTS (preload), `X-Frame-Options: DENY`, `nosniff`, strict `Referrer-Policy`, locked-down `Permissions-Policy`.
- **No dangerous DOM APIs** — React escaping everywhere, zero `dangerouslySetInnerHTML`; email templates escape interpolated values.
- **Validated inputs** — email/password/name checks client-side (`src/lib/validation.ts`) and enforced by Supabase Auth server-side.
- Secrets are git-ignored (`.env`); only `.env.example` is committed.

---

## ☁️ Deployment (Vercel)

1. Push the repo to GitHub and import it in Vercel.
2. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Project → Settings → Environment Variables.
3. Deploy — `vercel.json` ships the security headers automatically.

---

## 📁 Project Structure

```
DayFold/
├── index.html                  # SPA shell
├── vite.config.ts              # React plugin + build-time CSP injection
├── vercel.json                 # Production security headers
├── supabase/migrations/        # DB schema + RLS policies
├── public/                     # PWA manifest, favicon
└── src/
    ├── main.tsx                # Entry — imports styles, mounts <App/>
    ├── App.tsx                 # Provider tree + route switch (Shell)
    ├── router.tsx              # Hash router (navigate / useRoute)
    ├── pages/                  # Dashboard, Tracker, Tasks, CalendarPage,
    │                           # Notes, Goals, FitnessPlan, Analytics,
    │                           # Settings, LoginPage, Onboarding
    ├── components/
    │   ├── ui/                 # Button, Card, Modal, Tabs, fields, Toast…
    │   ├── features/           # QuickAdd forms, DayDrawer, ExerciseFigure,
    │   │                       # MealFigure, NotificationsDrawer
    │   ├── layout/             # Sidebar, TopBar, BottomNav
    │   ├── common/             # HabitIcon, ErrorBoundary, NetworkStatus
    │   └── auth/AuthProvider   # Supabase session context
    ├── store/                  # types, reducer store, seed data, analytics
    ├── lib/                    # date utils, constants, fitnessData,
    │                           # validation, supabase client, email template
    ├── services/               # auth, email, notification service
    └── styles/                 # tokens, base, motion, components,
                                # layout, pages, auth CSS
```

---

## 🧭 Usage Tips

- **Quick add** (sidebar or ➕ in the bottom bar) creates tasks, habits, notes, goals or reminders from anywhere.
- Selecting the **Fitness** focus area during onboarding (or creating an exercise habit) unlocks the animated weekly plan and Indian protein-rich meal guide.
- Toggle **light/dark/system** theme in Settings — the PWA chrome follows along.

---

*DayFold v1.0 — your data stays yours.*
