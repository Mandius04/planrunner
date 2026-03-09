import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function PlansPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;
  const plans = await prisma.tradePlan.findMany({
    where: { userId: session.user.id },
    orderBy: { updatedAt: "desc" },
    include: { _count: { select: { trades: true } } },
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Trade plans</h1>
        <Link
          href="/plans/new"
          className="rounded-lg bg-[var(--accent)] px-4 py-2 font-medium text-white hover:bg-[var(--accent-dim)]"
        >
          New plan
        </Link>
      </div>
      {plans.length === 0 ? (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-10 text-center text-[var(--muted)]">
          No plans yet. Create one to define entry/exit rules and track discipline.
          <br />
          <Link href="/plans/new" className="mt-4 inline-block text-[var(--accent)] hover:underline">
            Create your first plan
          </Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {plans.map((plan) => (
            <li key={plan.id}>
              <Link
                href={`/plans/${plan.id}`}
                className="block rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 hover:border-[var(--accent)] transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-medium">{plan.name}</span>
                    {plan.symbol && (
                      <span className="ml-2 text-sm text-[var(--muted)]">{plan.symbol}</span>
                    )}
                  </div>
                  <span className="text-sm text-[var(--muted)]">
                    {plan._count.trades} trades · {plan.isActive ? "Active" : "Paused"}
                  </span>
                </div>
                {plan.description && (
                  <p className="mt-1 text-sm text-[var(--muted)] line-clamp-1">{plan.description}</p>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
