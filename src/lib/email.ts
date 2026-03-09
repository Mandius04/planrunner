import { Resend } from "resend";

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

export async function sendVerificationEmail(email: string, token: string) {
  if (!resend) return { ok: false };
  const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
  const verifyUrl = `${baseUrl}/verify-email?token=${token}`;
  const { error } = await resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL || "PlanRunner <onboarding@resend.dev>",
    to: email,
    subject: "Verify your PlanRunner email",
    html: `
      <p>Thanks for signing up for PlanRunner.</p>
      <p>Click the link below to verify your email:</p>
      <p><a href="${verifyUrl}" style="color:#3fb950;">Verify email</a></p>
      <p>Or copy this URL: ${verifyUrl}</p>
      <p>This link expires in 24 hours.</p>
      <p>If you didn't create an account, you can ignore this email.</p>
    `,
  });
  return { ok: !error };
}
