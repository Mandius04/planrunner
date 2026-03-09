import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Logo from "@/components/Logo";
import Footer from "@/components/Footer";
import FeatureCard from "@/components/FeatureCard";
import {
  PlanIcon,
  JournalIcon,
  MarketIcon,
  ReviewIcon,
  StrategyIcon,
  ChatIcon,
} from "@/components/icons/FeatureIcons";

export default async function Home() {
  const session = await getServerSession(authOptions);
  if (session) redirect("/dashboard");

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-[#0c0f14] via-[#0d1117] to-[#0c0f14]">
      <header className="border-b border-[var(--border)] px-4 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-xl font-semibold text-[var(--accent)]">
            <Logo className="w-8 h-8" />
            PlanRunner
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="rounded-lg border border-[var(--border)] px-4 py-2 text-sm font-medium text-[var(--foreground)] hover:bg-[var(--card)] hover:border-[var(--muted)] transition-colors"
            >
              Log in
            </Link>
            <Link
              href="/signup"
              className="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-dim)] transition-colors"
            >
              Sign up
            </Link>
          </div>
        </div>
      </header>
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-20 text-center">
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-4">
          Trade with discipline.
          <br />
          <span className="text-[var(--accent)]">Stick to your plan.</span>
        </h1>
        <p className="text-[var(--muted)] max-w-xl mb-10">
          Define your rules. Log every trade. So you can trade with discipline, not emotion.
        </p>
        <div className="flex flex-wrap gap-4 justify-center">
          <Link
            href="/signup"
            className="rounded-lg bg-[var(--accent)] px-6 py-3 font-medium text-white hover:bg-[var(--accent-dim)]"
          >
            Start free
          </Link>
          <Link
            href="/login"
            className="rounded-lg border border-[var(--border)] px-6 py-3 hover:bg-[var(--card)]"
          >
            Log in
          </Link>
        </div>
        <p className="mt-6 text-xs text-[var(--muted)] max-w-md mx-auto">
          Not financial advice. For educational use only. <Link href="/disclaimer" className="text-[var(--accent)] hover:underline">Disclaimer</Link>
        </p>
        <p className="text-sm font-medium text-[var(--muted)] uppercase tracking-wider mt-20 mb-6">
          What you get
        </p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-4xl mx-auto text-left">
          <FeatureCard
            href="/signup"
            icon={<PlanIcon />}
            title="Trade plans"
            description="Set entry/exit rules and risk. Check when conditions are met."
          />
          <FeatureCard
            href="/signup"
            icon={<JournalIcon />}
            title="Journal"
            description="Log every trade—so you can spot patterns and stop repeating mistakes."
          />
          <FeatureCard
            href="/signup"
            icon={<StrategyIcon />}
            title="Strategy"
            description="Paste your strategy and get feedback on clarity, edge, and prop firm scaling."
          />
          <FeatureCard
            href="/signup"
            icon={<MarketIcon />}
            title="Market analyzer"
            description="High TF bias + scalper view for forex, futures, and commodities."
          />
          <FeatureCard
            href="/signup"
            icon={<ReviewIcon />}
            title="Setup review"
            description="Upload a chart or describe a setup—get ratings and feedback."
          />
          <FeatureCard
            href="/signup"
            icon={<ChatIcon />}
            title="Chat"
            description="Chat while charting. Your plan context is always available."
            accent
          />
        </div>
      </main>
      <Footer />
    </div>
  );
}
