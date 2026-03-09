import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ResendVerificationButton from "@/components/ResendVerificationButton";

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; email?: string }>;
}) {
  const { token, email } = await searchParams;

  if (token) {
    const vt = await prisma.verificationToken.findUnique({
      where: { token },
    });
    if (vt && vt.expiresAt > new Date()) {
      await prisma.user.updateMany({
        where: { email: vt.email },
        data: { emailVerified: new Date() },
      });
      await prisma.verificationToken.delete({ where: { id: vt.id } });
      redirect("/login?verified=1");
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-xl border border-[var(--border)] bg-[var(--card)] p-8 text-center">
        <h1 className="text-2xl font-bold mb-2">Check your email</h1>
        <p className="text-[var(--muted)] mb-6">
          {email ? (
            <>We sent a verification link to <strong className="text-[var(--foreground)]">{email}</strong>. Click it to verify your account.</>
          ) : (
            <>We sent a verification link to your email. Click it to verify your account.</>
          )}
        </p>
        {email && <ResendVerificationButton email={email} />}
        <p className="text-sm text-[var(--muted)] mt-6">
          Already verified?{" "}
          <Link href="/login" className="text-[var(--accent)] hover:underline">
            Log in
          </Link>
        </p>
        <Link
          href="/login"
          className="mt-4 rounded-lg bg-[var(--accent)] px-4 py-2 font-medium text-white hover:bg-[var(--accent-dim)] inline-block"
        >
          Go to login
        </Link>
      </div>
    </div>
  );
}
