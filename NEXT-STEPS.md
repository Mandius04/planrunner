# Next steps: go live, payments, email

## 1. Get the site running (deploy)

**Option A – Vercel (easiest)**  
- Push the repo to GitHub and import the project in [Vercel](https://vercel.com).  
- Use **Vercel Postgres** or **PlanetScale** (or any hosted DB) and set `DATABASE_URL`.  
- Run migrations: in Vercel project settings, add a build command that runs `prisma generate && prisma migrate deploy` (or use `prisma db push` for SQLite on a service that supports it). For production, prefer a real DB (e.g. Postgres) and `prisma migrate deploy`.  
- Set all env vars (see below).

**Option B – Railway / Render / Fly.io**  
- Connect the repo and set `DATABASE_URL` to their Postgres (or provided DB).  
- Set `NEXTAUTH_URL` to your app URL (e.g. `https://yourapp.railway.app`).  
- Build command: `prisma generate && next build`. Start: `next start`.

**Required env in production**

| Variable | Purpose |
|----------|--------|
| `DATABASE_URL` | Production DB (e.g. Postgres). For SQLite: `file:./prod.db` only if the host supports persistent disk. |
| `NEXTAUTH_URL` | Full app URL, e.g. `https://planrunner.app` |
| `NEXTAUTH_SECRET` | Random string (e.g. `openssl rand -base64 32`) |
| `RESEND_API_KEY` | So verification emails are sent |
| `RESEND_FROM_EMAIL` | Sender, e.g. `PlanRunner <noreply@yourdomain.com>` (must be verified in Resend) |
| `OPENAI_API_KEY` | For AI features |
| `ALPHA_VANTAGE_API_KEY` | For market data (optional) |
| `NEXT_PUBLIC_SUPPORT_EMAIL` | Shown on Support / Feedback / Rate us |

---

## 2. Email verification (already in the app)

- **Signup** creates the user, creates a verification token, and sends an email via Resend.  
- **Login** is blocked until `emailVerified` is set (link in email).  
- **Verify** page: `/verify-email?token=...` marks the user verified and redirects to login.  
- **Resend** link is on the “Check your email” page.

**What you need to do**

→ **See [RESEND-SETUP.md](./RESEND-SETUP.md)** for a step-by-step, idiot-proof guide (create account, get API key, add to `.env`, set from-email, test).

Short version: get a [Resend](https://resend.com) account, create an API key, add `RESEND_API_KEY` and `RESEND_FROM_EMAIL` to `.env`, set `NEXTAUTH_URL` to your app URL, restart the app.

If Resend is not configured or the send fails, the app currently **auto-verifies** the user so they can still log in (see `register/route.ts`). For production you may want to remove that fallback and require real verification.

---

## 3. Payments (Stripe)

**High-level flow**

1. **Stripe Dashboard**  
   - Create Products: e.g. “Journal”, “Pro”, “Premium”.  
   - For each product, create Prices: monthly, yearly (and optionally weekly).  
   - Note each Price ID (e.g. `price_xxx`).

2. **Env**  
   - `STRIPE_SECRET_KEY=sk_live_...`  
   - `STRIPE_WEBHOOK_SECRET=whsec_...` (from Stripe CLI or Dashboard → Webhooks).  
   - `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...` (for client-side redirect or Stripe.js if you add it later).

3. **Backend**  
   - **Checkout**: API route that creates a [Stripe Checkout Session](https://stripe.com/docs/api/checkout/sessions/create) with the chosen price, `success_url`, `cancel_url`, and `client_reference_id` = user id (after login) or session id.  
   - **Webhook**: API route that receives `checkout.session.completed` and `customer.subscription.updated` / `deleted`, then updates your DB (e.g. set user’s plan or store subscription id in a `Subscription` or `User.subscriptionStatus`).

4. **DB**  
   - Add something like `User.subscriptionStatus` and `User.stripeCustomerId` (and optionally a `Subscription` table with `userId`, `stripeSubscriptionId`, `priceId`, `status`, `currentPeriodEnd`).  
   - After webhook: set status to `active` / `canceled` / `past_due` and optionally which plan (Journal / Pro / Premium).

5. **Pricing page**  
   - “Get Journal” / “Get Pro” / “Get Premium” (and “Monthly” / “Annual”) call your checkout API with the chosen price id, then redirect to `session.url` (Stripe Checkout).

6. **Gating (optional)**  
   - Middleware or API checks: if the user’s plan doesn’t include a feature, redirect to pricing or show “Upgrade”.

**What’s in the repo**

- **Stripe** – `stripe` package, `/api/stripe/checkout` (POST with `priceId` → returns Stripe Checkout URL), `/api/stripe/webhook` (POST; handles `checkout.session.completed` and subscription updated/deleted; updates `User.stripeCustomerId`, `subscriptionStatus`, `subscriptionPlan`).
- **DB** – `User` has `stripeCustomerId`, `subscriptionStatus`, `subscriptionPlan`. Run `npx prisma db push` (or migrate) after pulling.

**Pricing page**

- Right now the pricing page still links to `/signup`. To switch to Stripe: add a small script or client component that, when the user is logged in, calls `POST /api/stripe/checkout` with the chosen `priceId` (from env: `STRIPE_PRICE_JOURNAL_MONTHLY`, etc.) and redirects to the returned `url`. If not logged in, send them to signup first.

**Webhook**

- In Stripe Dashboard → Developers → Webhooks, add endpoint `https://yourdomain.com/api/stripe/webhook`, select `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`, and copy the signing secret into `STRIPE_WEBHOOK_SECRET`.
- Local testing: `stripe listen --forward-to localhost:3000/api/stripe/webhook` and use the printed `whsec_...` as `STRIPE_WEBHOOK_SECRET`.
