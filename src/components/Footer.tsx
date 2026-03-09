import Link from "next/link";
import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="border-t border-[var(--border)] mt-auto">
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <Link href="/" className="flex items-center gap-2 text-[var(--accent)] font-semibold">
              <Logo className="w-7 h-7" />
              PlanRunner
            </Link>
            <p className="text-sm text-[var(--muted)] mt-2">
              Stick to your plan, so you can trade with discipline.
            </p>
          </div>
          <div>
            <h4 className="font-medium text-[var(--foreground)] mb-3">Features</h4>
            <ul className="space-y-2 text-sm text-[var(--muted)]">
              <li><Link href="/plans" className="hover:text-[var(--accent)]">Trade plans</Link></li>
              <li><Link href="/journal" className="hover:text-[var(--accent)]">Journal</Link></li>
              <li><Link href="/market" className="hover:text-[var(--accent)]">Market analyzer</Link></li>
              <li><Link href="/pricing" className="hover:text-[var(--accent)]">Pricing</Link></li>
              <li><Link href="/review" className="hover:text-[var(--accent)]">Setup review</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-[var(--foreground)] mb-3">Experiences</h4>
            <div className="space-y-3 text-sm text-[var(--muted)]">
              <p className="italic">&ldquo;Finally stopped revenge trading. The journal + plan link keeps me honest.&rdquo;</p>
              <p className="text-xs">— Swing trader, 2 years</p>
              <p className="italic">&ldquo;The setup review caught things I missed. Saved me from a few bad entries.&rdquo;</p>
              <p className="text-xs">— Day trader</p>
            </div>
          </div>
          <div>
            <h4 className="font-medium text-[var(--foreground)] mb-3">Ready?</h4>
            <Link
              href="/signup"
              className="inline-block rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-dim)]"
            >
              Start free
            </Link>
          </div>
        </div>
        <div className="mt-10 pt-6 border-t border-[var(--border)] flex flex-col sm:flex-row justify-between items-center gap-4 text-sm text-[var(--muted)]">
          <div className="flex items-center gap-3 flex-wrap">
            <p>© {new Date().getFullYear()} PlanRunner.</p>
            <Link
              href="/disclaimer"
              className="text-sm px-2 py-1 rounded hover:bg-[var(--border)]/50 hover:text-[var(--foreground)] transition-colors"
            >
              Disclaimer
            </Link>
            <Link
              href="/support"
              className="text-sm px-2 py-1 rounded hover:bg-[var(--border)]/50 hover:text-[var(--foreground)] transition-colors"
            >
              Support
            </Link>
            <Link
              href="/feedback"
              className="text-sm px-2 py-1 rounded hover:bg-[var(--border)]/50 hover:text-[var(--foreground)] transition-colors"
            >
              Feedback
            </Link>
            <Link
              href="/review-us"
              className="text-sm px-2 py-1 rounded hover:bg-[var(--border)]/50 hover:text-[var(--foreground)] transition-colors"
            >
              Rate us
            </Link>
            <Link
              href="/reviews"
              className="text-sm px-2 py-1 rounded hover:bg-[var(--border)]/50 hover:text-[var(--foreground)] transition-colors"
            >
              Reviews
            </Link>
          </div>
          <div className="flex gap-6">
            <Link href="/login" className="hover:text-[var(--foreground)]">Log in</Link>
            <Link href="/signup" className="hover:text-[var(--foreground)]">Sign up</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
