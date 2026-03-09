import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import Logo from "@/components/Logo";
import Footer from "@/components/Footer";

export default async function PricingPage() {
  const session = await getServerSession(authOptions);

  const tiers = [
    {
      name: "Journal",
      description: "Core journaling for traders who want to log and reflect.",
      price: { monthly: 5, weekly: 1.5, annual: 48 },
      features: [
        "Trade journal",
        "Link trades to plans",
        "Basic analytics",
      ],
      cta: "Get Journal",
      href: "/signup",
      highlight: false,
    },
    {
      name: "Pro",
      description: "Everything you need to plan, execute, and improve.",
      price: { monthly: 15, weekly: 4, annual: 144 },
      features: [
        "Everything in Journal",
        "Trade plans & conditions",
        "Setup review",
        "Strategy feedback",
        "Market analyzer",
        "Goals & adherence",
        "Chat with plan context",
      ],
      cta: "Get Pro",
      href: "/signup",
      highlight: true,
    },
    {
      name: "Premium",
      description: "Full power for serious traders and prop firm evaluators.",
      price: { monthly: 35, weekly: 9, annual: 336 },
      features: [
        "Everything in Pro",
        "Priority & unlimited analysis",
        "Custom prop firm rules",
        "Performance analytics & export",
        "Condition alerts",
        "API access",
      ],
      cta: "Get Premium",
      href: "/signup",
      highlight: false,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[var(--background)]">
      <header className="border-b border-[var(--border)] px-4 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-xl font-semibold text-[var(--accent)]">
            <Logo className="w-8 h-8" />
            PlanRunner
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/pricing" className="text-sm font-medium text-[var(--accent)]">
              Pricing
            </Link>
            <Link href={session ? "/dashboard" : "/login"} className="rounded-lg border border-[var(--border)] px-4 py-2 text-sm font-medium hover:bg-[var(--card)]">
              {session ? "Dashboard" : "Log in"}
            </Link>
            {!session && (
              <Link href="/signup" className="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white">
                Sign up
              </Link>
            )}
          </div>
        </div>
      </header>
      <main className="flex-1 py-16 px-4">
        <div className="max-w-5xl mx-auto text-center mb-12">
          <h1 className="text-3xl sm:text-4xl font-bold mb-3">Simple, transparent pricing</h1>
          <p className="text-[var(--muted)]">
            Weekly, monthly, or annual. Choose what fits.
          </p>
          <p className="text-xs text-[var(--muted)] mt-2">
            Weekly costs more overall. Annual saves you the most.
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {tiers.map((tier) => (
            <div
              key={tier.name}
              className={`rounded-xl border p-6 flex flex-col ${
                tier.highlight
                  ? "border-[var(--accent)] bg-[var(--card)] shadow-lg shadow-[var(--accent)]/5"
                  : "border-[var(--border)] bg-[var(--card)]"
              }`}
            >
              <h2 className="text-lg font-semibold mb-1">{tier.name}</h2>
              <p className="text-sm text-[var(--muted)] mb-4">{tier.description}</p>
              <div className="mb-6">
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-bold">${tier.price.monthly}</span>
                  <span className="text-sm text-[var(--muted)]">/month</span>
                </div>
                <p className="text-xs text-[var(--muted)] mt-1">
                  ${tier.price.weekly}/wk · ${tier.price.annual}/yr
                </p>
              </div>
              <ul className="space-y-2 text-sm mb-6 flex-1">
                {tier.features.map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <span className="text-[var(--accent)]">✓</span>
                    {f}
                  </li>
                ))}
              </ul>
              <Link
                href={tier.href}
                className={`block w-full text-center rounded-lg py-2.5 text-sm font-medium transition-colors ${
                  tier.highlight
                    ? "bg-[var(--accent)] text-white hover:bg-[var(--accent-dim)]"
                    : "border border-[var(--border)] hover:bg-[var(--card-hover)]"
                }`}
              >
                {tier.cta}
              </Link>
            </div>
          ))}
        </div>
        <p className="text-center text-xs text-[var(--muted)] mt-8">
          {session ? (
            <>Already have an account? <Link href="/billing" className="text-[var(--accent)] hover:underline">Manage billing</Link></>
          ) : (
            "Start free today. Log in to subscribe."
          )}
        </p>
      </main>
      <Footer />
    </div>
  );
}
