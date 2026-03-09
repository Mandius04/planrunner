# PlanRunner – Trade Plan Executor & Journal

A full-stack app for traders: define trade plans (entry/exit rules), log trades, track plan adherence, and get AI-powered journal analysis and strategy feedback.

## Features

- **Trade plans** – Create plans with entry rules, exit rules (take profit/stop loss), risk %, and symbol/asset class. Pause or edit anytime.
- **Condition checker** – Demo flow to “check” conditions (production can plug in a price data API).
- **Trade journal** – Log trades, link to a plan, mark whether you followed the plan. List and detail views.
- **AI journal analysis** – Per-trade AI feedback on execution, psychology, and one concrete improvement (requires OpenAI API key).
- **Strategy AI** – Paste your strategy text and get structured feedback on clarity, edge, risk, and execution.
- **Dashboard** – Total trades, P&L, plan adherence %, and quick links to plans and journal.

## How to run

### 1. Install dependencies

```bash
cd trade-plan-executor
npm install
```

### 2. Environment variables

Copy `.env.example` to `.env` (or use the existing `.env`) and set:

- `DATABASE_URL` – SQLite default: `file:./dev.db`
- `NEXTAUTH_SECRET` – Random string for session encryption (e.g. `openssl rand -base64 32`)
- `NEXTAUTH_URL` – App URL (e.g. `http://localhost:3000`)
- `OPENAI_API_KEY` – Your OpenAI API key (required for AI journal and Strategy AI)

### 3. Create the database

```bash
npx prisma db push
```

This creates `prisma/dev.db` and the tables.

### 4. Start the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Sign up, then use Dashboard, Plans, Journal, and Strategy AI.

---

## What to do further

### Product and growth

1. **Add payments** – Integrate Stripe (or Paddle) for subscriptions (e.g. $29–49/mo). Put AI analysis and/or Strategy AI behind a paywall; keep plans + journal free or freemium.
2. **Email alerts** – When “conditions met” (once you have real price data), send email or push so users don’t have to poll.
3. **Broker/API integrations** – Optional: import trades from brokers (e.g. CSV or API) and pull live prices for the condition checker.
4. **Content and SEO** – Blog posts on trading discipline, journaling, and plan execution. Target keywords like “trade journal”, “trading plan template”, “avoid emotional trading”.
5. **Community** – Discord or subreddit for users to share plans (anonymized) and discipline tips.

### Technical

- **Production DB** – For production, switch from SQLite to Postgres (e.g. Vercel Postgres, Supabase, Neon). Update `DATABASE_URL` and run `prisma migrate deploy`.
- **Auth** – Consider OAuth (Google/GitHub) in addition to email/password.
- **Real-time conditions** – Use a cron job or serverless function to fetch prices (e.g. Alpha Vantage, Yahoo Finance) and evaluate rules; store “conditions met” and notify users.

### Monetization (path to $1k–3k/week)

- **Pricing** – Free: 1–2 plans, limited journal. Pro: unlimited plans, full journal, AI analysis, Strategy AI ($29–49/mo).
- **Launch** – Product Hunt, Reddit (r/Daytrading, r/Forex, r/options), Twitter/X and YouTube (trading psychology and journaling).
- **Partnerships** – Affiliate or co-marketing with trading educators and prop firms; “use PlanRunner to pass your eval by following your plan.”

---

## Scripts

| Command        | Description                |
|----------------|----------------------------|
| `npm run dev`  | Start dev server           |
| `npm run build`| Build for production       |
| `npm run start`| Start production server   |
| `npm run db:push` | Sync Prisma schema to DB |
| `npm run db:studio` | Open Prisma Studio (DB UI) |

## Stack

- **Next.js 14** (App Router), **TypeScript**, **Tailwind**
- **Prisma** + **SQLite** (dev); use Postgres in production
- **NextAuth** (credentials)
- **OpenAI** (gpt-4o-mini) for AI journal and Strategy AI
