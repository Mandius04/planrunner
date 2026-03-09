# PlanRunner – Idiot-Proof Next Steps

Follow these steps **in order**. Do not skip any step.

---

## Step 1: Get the app running (if not already)

1. Open a terminal (PowerShell or Command Prompt).
2. Go to the project folder:
   ```
   cd C:\Users\mandi\trade-plan-executor
   ```
3. Install dependencies (if you haven’t):
   ```
   npm install
   ```
4. Create the database (if you haven’t):
   ```
   npx prisma db push
   ```
5. Copy `.env.example` to `.env` if you don’t have `.env` yet.
6. Edit `.env` and set at least:
   - `NEXTAUTH_SECRET=any-long-random-string-here` (e.g. `abc123xyz789`)
7. Start the app:
   ```
   npm run dev
   ```
8. Open **http://localhost:3000** in your browser.
9. Sign up, then log in.

---

## Step 2: Add API keys (required for AI features)

1. Open the `.env` file in the project folder.
2. Get an **OpenAI API key**: https://platform.openai.com/api-keys  
   - Create an account if needed.  
   - Create a new key.  
   - Add to `.env`:
     ```
     OPENAI_API_KEY=sk-your-key-here
     ```
3. Get an **Alpha Vantage API key** (only for Market Analyzer): https://www.alphavantage.co/support/#api-key  
   - Free, no credit card.  
   - Add to `.env`:
     ```
     ALPHA_VANTAGE_API_KEY=your-key-here
     ```
4. Save `.env`.
5. Restart the app: stop it with **Ctrl+C**, then run `npm run dev` again.

---

## Step 3: Test each feature

1. **Dashboard** – Check that totals and stats show.
2. **Plans** – Create a trade plan (name, entry rules, exit rules).
3. **Journal** – Log a trade and link it to a plan.
4. **Market Analyzer** – Pick forex/futures/commodities, click **Analyze bias**.
5. **Setup Review** – Upload a chart screenshot, optionally select a plan, click **Analyze setup**.
6. **Chat** – Click **Chat (popup)** on the dashboard, place the window next to TradingView, send a message.
7. **Strategy AI** – Paste your strategy text, click **Analyze strategy**.

---

## Step 4: Deploy (when ready to go live)

1. Create a **Vercel** account: https://vercel.com  
2. Install Vercel CLI (optional):
   ```
   npm i -g vercel
   ```
3. Push your code to **GitHub** (create a repo and push).
4. On Vercel: **New Project** → Import your GitHub repo.
5. Add environment variables:
   - `DATABASE_URL` – Use a hosted database (e.g. Vercel Postgres, Neon, Supabase).
   - `NEXTAUTH_SECRET` – New random string.
   - `NEXTAUTH_URL` – Your Vercel URL (e.g. `https://your-app.vercel.app`).
   - `OPENAI_API_KEY` – Your key.
   - `ALPHA_VANTAGE_API_KEY` – Your key.
6. Deploy.

**Important:** For production, switch from SQLite to Postgres. Update `prisma/schema.prisma` datasource and run `npx prisma migrate deploy`.

---

## Step 5: Monetize (when you want to charge)

1. Add **Stripe** (or similar): https://stripe.com  
2. Create a product and price (e.g. $29/month).
3. Add a checkout flow (e.g. Stripe Checkout or Stripe Elements).
4. Limit some features for free users and unlock them for paid users.

---

## Quick reference

| Task              | Command                    |
|-------------------|----------------------------|
| Start app         | `npm run dev`              |
| Stop app          | **Ctrl+C** in terminal     |
| Reset database    | Delete `prisma/dev.db`, then `npx prisma db push` |
| View database     | `npx prisma studio`        |

---

## If something breaks

| Problem                         | What to do                                          |
|---------------------------------|------------------------------------------------------|
| "npm is not recognized"         | Install Node.js from https://nodejs.org (LTS)       |
| "Port 3000 in use"              | Close the other app or run `npm run dev -- -p 3001` |
| "OpenAI API key not configured" | Add `OPENAI_API_KEY` to `.env` and restart          |
| Blank page or 500 error         | Check the terminal for errors                       |

---

**You’re done.** Run the app, test features, then deploy when you’re ready.
