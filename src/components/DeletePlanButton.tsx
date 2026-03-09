"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function DeletePlanButton({ planId, planName }: { planId: string; planName: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    if (!confirm(`Delete plan "${planName}"? This cannot be undone.`)) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/plans/${planId}`, { method: "DELETE" });
      if (res.ok) router.push("/plans");
      else router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={loading}
      className="rounded-lg border border-[var(--border)] px-4 py-2 text-sm font-medium text-[var(--danger)] hover:bg-[var(--danger)]/10 disabled:opacity-50"
    >
      {loading ? "Deleting…" : "Delete plan"}
    </button>
  );
}
