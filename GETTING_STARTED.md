# Get PlanRunner Up and Running — Step by Step

Follow these steps in order. Do not skip any step.

---

## Step 1: Open a Terminal

- **Windows**: Press `Win + R`, type `cmd`, press Enter.  
  Or: Open PowerShell from the Start menu.
- **Mac**: Press `Cmd + Space`, type `Terminal`, press Enter.

---

## Step 2: Go to the Project Folder

Type this and press Enter (change the path if your project is somewhere else):

```
cd C:\Users\mandi\trade-plan-executor
```

---

## Step 3: Install Dependencies

Type and press Enter:

```
npm install
```

Wait until it finishes. You should see something like "added X packages" with no red errors.

---

## Step 4: Create the Database

Type and press Enter:

```
npx prisma db push
```

You should see "Your database is now in sync with your Prisma schema."

---

## Step 5: Set Up Environment Variables

1. Open the project folder in File Explorer.
2. Find the file named **`.env`** (if you don't see it, enable "Show hidden files").
3. Open `.env` in Notepad or any text editor.
4. Make sure it has these lines:

```
DATABASE_URL="file:./dev.db"
NEXTAUTH_SECRET="your-random-secret-change-this-123"
NEXTAUTH_URL="http://localhost:3000"
OPENAI_API_KEY=
ALPHA_VANTAGE_API_KEY=
```

5. **NEXTAUTH_SECRET**: Replace `your-random-secret-change-this-123` with any long random string (e.g. 32 random letters and numbers). It's used to encrypt sessions. For testing, `abc123xyz789replaceinproduction` is fine.
6. **OPENAI_API_KEY**: Leave empty for now if you don't have one. AI journal, Strategy AI, and Market Analyzer won't work, but the rest will. If you have one: put it after `OPENAI_API_KEY=` (no quotes, no spaces).
7. **ALPHA_VANTAGE_API_KEY**: For the **Market Analyzer** (forex, futures, commodities bias). Get a free key at https://www.alphavantage.co/support/#api-key — put it after `ALPHA_VANTAGE_API_KEY=` (no quotes). Leave empty if you skip the Market Analyzer for now.
8. Save and close the file.

---

## Step 6: Start the Website

In the same terminal, type and press Enter:

```
npm run dev
```

You should see:

```
▲ Next.js 14.x.x
- Local: http://localhost:3000
```

---

## Step 7: Open the Website

1. Open your web browser (Chrome, Edge, Firefox).
2. In the address bar, type: **http://localhost:3000**
3. Press Enter.

You should see the PlanRunner landing page.

---

## Step 8: Create an Account

1. Click **Sign up** (or "Start free").
2. Enter your email and a password (at least 6 characters).
3. Click **Create account**.
4. You'll be taken to the login page. Log in with the same email and password.
5. You'll land on the **Dashboard**.

---

## Step 9: You’re Done

You can now:

- Create **Trade Plans** (Plans).
- **Log trades** (Journal).
- Use **Market Analyzer** (forex, futures, commodities — high-to-mid timeframe bias; needs ALPHA_VANTAGE_API_KEY + OPENAI_API_KEY).
- Use **Strategy AI** (paste your strategy and get feedback).
- Use **AI Journal Analysis** (only if you added an OpenAI API key in Step 5).

---

## If Something Goes Wrong

| Problem | What to do |
|---------|------------|
| "npm is not recognized" | Install Node.js from https://nodejs.org (LTS version). Restart the terminal. |
| "Port 3000 is already in use" | Another app is using port 3000. Close it, or run `npm run dev -- -p 3001` and use http://localhost:3001 |
| Blank page or errors | Make sure you ran `npx prisma db push` (Step 4). |
| "OpenAI API key not configured" | AI features need an API key. Add `OPENAI_API_KEY=sk-...` to `.env` and restart `npm run dev`. |

---

## To Stop the Website

In the terminal where `npm run dev` is running, press **Ctrl + C**.

To start it again later: go to the project folder, run `npm run dev`, then open http://localhost:3000.
