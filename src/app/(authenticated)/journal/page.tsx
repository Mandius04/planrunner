import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import JournalCalendarWithCurtain from "@/components/JournalCalendarWithCurtain";

export default async function JournalPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;
  const trades = await prisma.trade.findMany({
    where: { userId: session.user.id },
    orderBy: { exitTime: "desc" },
    include: { plan: { select: { id: true, name: true } } },
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Trade journal</h1>
        <Link
          href="/journal/new"
          className="rounded-lg bg-[var(--accent)] px-4 py-2 font-medium text-white hover:bg-[var(--accent-dim)]"
        >
          Log trade
        </Link>
      </div>
      {trades.length === 0 ? (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-10 text-center text-[var(--muted)]">
          No trades yet. Log your first trade to start building your journal and get deeper feedback on your setups.
          <br />
          <Link href="/journal/new" className="mt-4 inline-block text-[var(--accent)] hover:underline">
            Log a trade
          </Link>
        </div>
      ) : (
        <>
          <JournalCalendarWithCurtain trades={trades.map((t) => ({ pnl: t.pnl, exitTime: t.exitTime }))} />
          <ul className="space-y-3 mt-6">
            {trades.map((t) => (
              <li key={t.id}>
                <Link
                  href={`/journal/${t.id}`}
                  className="block rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 hover:border-[var(--accent)] transition-colors"
                >
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div>
                      <span className="font-medium">{t.symbol}</span>
                      <span className="ml-2 text-sm text-[var(--muted)]">{t.side}</span>
                      {t.plan && (
                        <span className="ml-2 text-xs text-[var(--accent)]">{t.plan.name}</span>
                      )}
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                      <span className={t.pnl >= 0 ? "text-[var(--accent)]" : "text-[var(--danger)]"}>
                        {t.pnl >= 0 ? "+" : ""}{t.pnl.toFixed(2)}
                      </span>
                      <span className="text-[var(--muted)]">
                        {t.exitTime.toLocaleDateString()}
                      </span>
                      {t.followedPlan ? (
                        <span className="text-[var(--accent)]">✓ Plan</span>
                      ) : (
                        <span className="text-[var(--danger)]">✗</span>
                      )}
                    </div>
                  </div>
                  {t.notes && (
                    <p className="mt-1 text-sm text-[var(--muted)] line-clamp-1">{t.notes}</p>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
