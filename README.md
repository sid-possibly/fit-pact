# Fit Pact

A private accountability platform for two friends improving fitness together across different countries.

## Tech Stack

- **Frontend:** Next.js 15 (App Router), TypeScript, Tailwind CSS, shadcn/ui, React Hook Form, Zod, Recharts, Framer Motion
- **Backend:** Supabase (Auth, PostgreSQL, Storage, Realtime)
- **Deployment:** Vercel

## Getting Started

### 1. Clone and Install

```bash
git clone <repo-url>
cd fitPact
npm install
```

### 2. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run the files in order:
   - `supabase/schema.sql` — creates tables, RLS policies, triggers, and storage bucket
   - `supabase/seed.sql` — seeds default challenges
3. Go to **Authentication > Providers** and enable Email provider
4. Go to **Authentication > URL Configuration** and set:
   - Site URL: `http://localhost:3000` (or your Vercel URL)
   - Redirect URLs: `http://localhost:3000/auth/callback`
5. Create two users in **Authentication > Users**:
   - `sidharth@example.com`
   - `tanmay@example.com`
6. Update their profiles using the commented SQL in `supabase/seed.sql`

### 3. Environment Variables

Copy the example env file and fill in your Supabase credentials:

```bash
cp .env.example .env.local
```

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

Find these in Supabase Dashboard > Settings > API.

### 4. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deployment (Vercel)

1. Push your code to GitHub
2. Import the repo in [Vercel](https://vercel.com)
3. Add environment variables in Vercel project settings:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
4. Update Supabase Auth redirect URLs to include your Vercel domain:
   - `https://your-app.vercel.app/auth/callback`
5. Deploy

## Project Structure

```
src/
├── app/                  # Next.js App Router pages
│   ├── page.tsx          # Landing page
│   ├── login/            # Authentication
│   ├── dashboard/        # Overview dashboard
│   ├── check-in/         # Daily fitness logging
│   ├── feed/             # Social activity feed
│   ├── analytics/        # Charts and insights
│   ├── progress/         # Progress photos
│   ├── challenges/       # Gamified challenges
│   └── profile/          # User profile and goals
├── components/
│   ├── ui/               # shadcn/ui components
│   ├── layout/           # App shell and navigation
│   ├── charts/           # Recharts wrappers
│   ├── feed/               # Feed item components
│   └── shared/           # Reusable components
├── lib/
│   ├── supabase/         # Supabase client setup
│   ├── db/               # Database queries
│   ├── scoring.ts        # Daily/weekly score calculation
│   ├── timezone.ts       # Timezone utilities
│   └── validations.ts    # Zod schemas
└── types/                # TypeScript types
supabase/
├── schema.sql            # Database schema + RLS
└── seed.sql              # Seed data
```

## Features

- **Authentication** — Email/password and magic link, restricted to two allowed emails
- **Daily Check-In** — Weight, nutrition, workout, cardio, water, sleep, mood, energy
- **Dashboard** — Stats cards, weight trend chart, friend status, challenge progress
- **Activity Feed** — Real-time updates with reactions and comments
- **Analytics** — Trend charts with 7/30/90 day and all-time filters
- **Progress Photos** — Upload front/side/back photos with timeline and comparison views
- **Challenges** — Gamified goals with progress tracking
- **Scoring** — Daily score out of 100, weekly score aggregation

## Allowed Users

Only these emails can sign up:

- `sidharth@example.com`
- `tanmay@example.com`

## License

Private — for personal use only.
