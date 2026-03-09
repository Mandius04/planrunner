import Link from "next/link";
import ChatPopupButton from "@/components/ChatPopupButton";
import FeatureCard from "@/components/FeatureCard";
import MarketPreview from "@/components/MarketPreview";
import {
  PlanIcon,
  JournalIcon,
  MarketIcon,
  ReviewIcon,
  ChatIcon,
  StrategyIcon,
  GoalIcon,
  PlusIcon,
} from "@/components/icons/FeatureIcons";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function getStats(userId: string) {
  const trades = await prisma.trade.findMany({
    where: { userId },
    select: { pnl: true, followedPlan: true },
  });
  const totalPnl = trades.reduce((s, t) => s + t.pnl, 0);
  const withPlan = trades.filter((t) => t.followedPlan).length;
  const adherence = trades.length ? Math.round((withPlan / trades.length) * 100) : 0;
  const planCount = await prisma.tradePlan.count({ where: { userId } });
  return {
    totalTrades: trades.length,
    totalPnl: Math.round(totalPnl * 100) / 100,
    planAdherencePercent: adherence,
    activePlans: planCount,
  };
}

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;
  const stats = await getStats(session.user.id);
  const name = session.user?.name || session.user?.email?.split("@")[0] || "Trader";

  return (
    <div>
      {/* Welcome */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[var(--foreground)] mb-1">Welcome back, {name}</h1>
        <p className="text-[var(--muted)]">
          Stick to your plan. Log your trades.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
          <p className="text-[var(--muted)] text-sm mb-1">Trades</p>
          <p className="text-2xl font-bold">{stats.totalTrades}</p>
        </div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
          <p className="text-[var(--muted)] text-sm mb-1">P&L</p>
          <p className={`text-2xl font-bold ${stats.totalPnl >= 0 ? "text-[var(--accent)]" : "text-[var(--danger)]"}`}>
            {stats.totalPnl >= 0 ? "+" : ""}{stats.totalPnl}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
          <p className="text-[var(--muted)] text-sm mb-1">Adherence</p>
          <p className="text-2xl font-bold">{stats.planAdherencePercent}%</p>
        </div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
          <p className="text-[var(--muted)] text-sm mb-1">Plans</p>
          <p className="text-2xl font-bold">{stats.activePlans}</p>
        </div>
      </div>

      {/* Quick actions */}
      <div className="flex flex-wrap gap-3 mb-8">
        <Link
          href="/plans/new"
          className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-2.5 font-medium text-white hover:bg-[var(--accent-dim)] transition-colors"
        >
          <PlusIcon />
          New plan
        </Link>
        <Link
          href="/journal/new"
          className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] px-5 py-2.5 hover:bg-[var(--card)] hover:border-[var(--muted)] transition-colors"
        >
          <JournalIcon />
          Log trade
        </Link>
        <ChatPopupButton />
      </div>

      <div className="mb-8">
        <MarketPreview />
      </div>

      {/* Tools & features */}
      <h2 className="text-base font-semibold text-[var(--foreground)] mb-3">Tools</h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <FeatureCard
          href="/plans"
          icon={<PlanIcon />}
          title="Plans"
          description="Entry/exit rules, risk %, conditions."
        />
        <FeatureCard
          href="/journal"
          icon={<JournalIcon />}
          title="Journal"
          description="Log trades, link to plans, smart analysis."
        />
        <FeatureCard
          href="/market"
          icon={<MarketIcon />}
          title="Market"
          description="Bias + scalper view."
        />
        <FeatureCard
          href="/review"
          icon={<ReviewIcon />}
          title="Setup Review"
          description="Get setup ratings and feedback."
        />
        <FeatureCard
          href="/chat"
          icon={<ChatIcon />}
          title="Chat"
          description="Chat while charting. Plan context included."
        />
        <FeatureCard
          href="/analyze"
          icon={<StrategyIcon />}
          title="Strategy"
          description="Feedback on clarity and edge."
        />
        <FeatureCard
          href="/goals"
          icon={<GoalIcon />}
          title="Goals"
          description="Daily/weekly/monthly goals."
        />
      </div>
    </div>
  );
}
