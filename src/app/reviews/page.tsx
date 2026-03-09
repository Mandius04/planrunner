import Link from "next/link";
import Logo from "@/components/Logo";
import Footer from "@/components/Footer";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

function StarIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      className={`w-5 h-5 ${filled ? "text-amber-400" : "text-[var(--border)]"}`}
      fill="currentColor"
      viewBox="0 0 20 20"
    >
      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
    </svg>
  );
}

export default async function ReviewsPage() {
  const session = await getServerSession(authOptions);
  let reviews: { id: string; stars: number; comment: string | null; createdAt: Date; authorName: string | null }[] = [];
  try {
    if (prisma.review) {
      reviews = await prisma.review.findMany({
        orderBy: { createdAt: "desc" },
        take: 100,
        select: {
          id: true,
          stars: true,
          comment: true,
          createdAt: true,
          user: { select: { name: true } },
        },
      }).then((rows) =>
        rows.map((r) => ({
          id: r.id,
          stars: r.stars,
          comment: r.comment,
          createdAt: r.createdAt,
          authorName: r.user?.name ?? "Trader",
        }))
      );
    }
  } catch {
    // show empty list if DB not ready
  }

  const content = (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-2">What traders say</h1>
      <p className="text-[var(--muted)] mb-8">
        Reviews from people using PlanRunner. <Link href="/review-us" className="text-[var(--accent)] hover:underline">Rate us</Link> if you’re a user.
      </p>
      {reviews.length === 0 ? (
        <p className="text-[var(--muted)]">No reviews yet. Be the first to leave one after signing in.</p>
      ) : (
        <ul className="space-y-6">
          {reviews.map((r) => (
            <li key={r.id} className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
              <div className="flex items-center gap-2 mb-2">
                <div className="flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <StarIcon key={n} filled={n <= r.stars} />
                  ))}
                </div>
                <span className="text-sm text-[var(--muted)]">
                  {r.authorName} · {new Date(r.createdAt).toLocaleDateString()}
                </span>
              </div>
              {r.comment && <p className="text-sm text-[var(--foreground)]">{r.comment}</p>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );

  if (session) {
    return content;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-[var(--border)] px-4 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-lg font-semibold text-[var(--accent)]">
            <Logo className="w-7 h-7" />
            PlanRunner
          </Link>
          <div className="flex gap-4 text-sm">
            <Link href="/pricing" className="text-[var(--muted)] hover:text-[var(--foreground)]">Pricing</Link>
            <Link href="/login" className="text-[var(--muted)] hover:text-[var(--foreground)]">Log in</Link>
            <Link href="/signup" className="text-[var(--accent)] font-medium">Sign up</Link>
          </div>
        </div>
      </header>
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-10">
        {content}
      </main>
      <Footer />
    </div>
  );
}
