import Link from "next/link";

export const metadata = {
  title: "Disclaimer | PlanRunner",
  description: "Legal disclaimer and risk disclosure for PlanRunner.",
};

export default function DisclaimerPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <Link href="/" className="text-sm text-[var(--muted)] hover:text-[var(--accent)] mb-8 inline-block">
        ← Back
      </Link>
      <h1 className="text-2xl font-bold mb-6">Disclaimer & Legal</h1>

      <div className="space-y-6 text-sm text-[var(--muted)] [&_strong]:text-[var(--foreground)]">
        <section>
          <h2 className="text-lg font-semibold text-[var(--foreground)] mb-2">Not Financial Advice</h2>
          <p>
            PlanRunner and all content, tools, AI outputs, and features are for <strong>educational and informational purposes only</strong>.
            Nothing on this site constitutes financial, investment, trading, or legal advice. You should not rely on any information,
            analysis, or output from this service to make trading or investment decisions. Always consult a qualified financial advisor
            before making any financial decisions.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--foreground)] mb-2">Trading Risk</h2>
          <p>
            <strong>Trading in financial markets involves substantial risk of loss</strong> and is not suitable for every investor.
            The valuation of investments may fluctuate, and you may lose some or all of your invested capital. Past performance
            is not indicative of future results. Leverage and derivatives can magnify gains and losses.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--foreground)] mb-2">AI & Technology</h2>
          <p>
            AI-generated content, analysis, and recommendations are provided &quot;as is&quot; and may contain errors, inaccuracies, or
            omissions. AI does not guarantee accuracy or suitability for your situation. Do not treat AI outputs as professional
            advice. We do not warrant the reliability, completeness, or timeliness of any data or analysis.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--foreground)] mb-2">No Warranty</h2>
          <p>
            This service is provided &quot;as is&quot; without warranty of any kind. PlanRunner disclaims all warranties, express or implied,
            including merchantability and fitness for a particular purpose. We are not liable for any losses or damages arising
            from your use of this service.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--foreground)] mb-2">Your Responsibility</h2>
          <p>
            You are solely responsible for your trading decisions and for ensuring compliance with applicable laws and regulations
            in your jurisdiction. Use this service at your own risk.
          </p>
        </section>
      </div>

      <p className="mt-10 text-xs text-[var(--muted)]">
        © {new Date().getFullYear()} PlanRunner. All rights reserved.
      </p>
    </div>
  );
}
