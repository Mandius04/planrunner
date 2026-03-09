# Resend setup – step by step

Get verification emails working so new users can verify their email and log in.

---

## You already did: API key in `.env`

You have `RESEND_API_KEY="re_..."` in your `.env` file. Good.

---

## Do this next (only 2 things)

### 1. Add the “from” email to `.env`

Resend needs to know what address the email is **from**. You don’t have to click anything on Resend’s website for this.

1. Open your **`.env`** file in the project.
2. Add this line (or change it if it’s already there):

   ```env
   RESEND_FROM_EMAIL="PlanRunner <onboarding@resend.dev>"
   ```

3. Save the file.

That’s it. `onboarding@resend.dev` is Resend’s default sender; it works for testing. Later you can use your own domain if you want.

---

### 2. Restart the app

So it picks up the new variable.

1. In the terminal where the app is running, press **Ctrl+C** to stop it.
2. Run again: `npm run dev`.

---

## Test it

1. Open **http://localhost:3000** in the browser.
2. Click **Sign up**.
3. Enter your real email and a password, then sign up.
4. You should see **“Check your email”**.
5. Check your inbox (and spam). You should get an email from PlanRunner with a **“Verify email”** link.
6. Click that link. You’ll be sent to the app and can log in.

If no email arrives, check **Resend → Logs** in the Resend dashboard to see if the send failed, and that both `RESEND_API_KEY` and `RESEND_FROM_EMAIL` are in `.env` and you restarted the app.

---

## Summary

| In `.env` | What to set |
|-----------|-------------|
| `RESEND_API_KEY` | You already have this. |
| `RESEND_FROM_EMAIL` | `PlanRunner <onboarding@resend.dev>` |
| `NEXTAUTH_URL` | `http://localhost:3000` (for local testing) – usually already there. |

No need to go to another “page” on Resend. Just add that one line to `.env`, restart, and test signup.
