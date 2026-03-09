"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

type Subscription = { plan: string | null; status: string | null; hasPaymentMethod: boolean };

const PLAN_LABELS: Record<string, string> = {
  journal: "Journal",
  pro: "Pro",
  premium: "Premium",
};

export default function BillingPage() {
  const [sub, setSub] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/user/subscription")
      .then((r) => r.json())
      .then((data) => setSub(data))
      .catch(() => setSub({ plan: null, status: null, hasPaymentMethod: false }))
      .finally(() => setLoading(false));
  }, []);

  const planLabel = sub?.plan ? PLAN_LABELS[sub.plan] || sub.plan : "Free";
  const isActive = sub?.status === "active";

  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-bold mb-2">Billing</h1>
      <p className="text-[var(--muted)] mb-6">
        Manage your plan and subscription.
      </p>

      <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 space-y-6">
        {loading ? (
          <p className="text-sm text-[var(--muted)]">Loading…</p>
        ) : (
          <>
            <div>
              <h2 className="text-sm font-semibold text-[var(--muted)] uppercase tracking-wider mb-2">Current plan</h2>
              <p className="text-lg font-semibold text-[var(--foreground)]">{planLabel}</p>
              {sub?.status && (
                <p className={`text-sm mt-1 ${isActive ? "text-emerald-500" : "text-[var(--muted)]"}`}>
                  {isActive ? "Active" : sub.status === "canceled" ? "Canceled" : sub.status === "past_due" ? "Past due" : sub.status}
                </p>
              )}
            </div>

            <div className="pt-4 border-t border-[var(--border)]">
              <h2 className="text-sm font-semibold text-[var(--muted)] uppercase tracking-wider mb-3">Change plan</h2>
              <p className="text-sm text-[var(--muted)] mb-4">
                Upgrade, downgrade, or switch between Journal, Pro, and Premium. You can change at any time.
              </p>
              <Link
                href="/pricing"
                className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-dim)] transition-colors"
              >
                View plans & change
              </Link>
            </div>

            {sub?.hasPaymentMethod && (
              <div className="pt-4 border-t border-[var(--border)]">
                <h2 className="text-sm font-semibold text-[var(--muted)] uppercase tracking-wider mb-2">Payment</h2>
                <p className="text-sm text-[var(--muted)]">
                  Invoices and payment method are managed via Stripe. You will receive receipts by email.
                </p>
              </div>
            )}
          </>
        )}
      </div>

      <p className="text-xs text-[var(--muted)] mt-6">
        Questions? <Link href="/support" className="text-[var(--accent)] hover:underline">Contact support</Link>.
      </p>
    </div>
  );
}
