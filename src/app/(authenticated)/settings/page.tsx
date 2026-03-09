"use client";

import { useState, useEffect } from "react";
import { PROP_FIRMS } from "@/lib/prop-firms";

export default function SettingsPage() {
  const [propFirmId, setPropFirmId] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/user/preferences")
      .then((r) => r.json())
      .then((data) => setPropFirmId(data.propFirmId || ""))
      .finally(() => setLoading(false));
  }, []);

  async function handleSave() {
    setSaving(true);
    try {
      const res = await fetch("/api/user/preferences", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ propFirmId: propFirmId || null }),
      });
      if (res.ok) {
        const data = await res.json();
        setPropFirmId(data.propFirmId || "");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-bold mb-2">Settings</h1>
      <p className="text-[var(--muted)] mb-6">
        Choose your prop firm so we can keep your journal and feedback aligned with the right rules.
      </p>

      <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6">
        <h2 className="text-base font-semibold mb-3">Prop firm</h2>
        <p className="text-sm text-[var(--muted)] mb-4">
          Your journal, setup review, and strategy feedback will use these rules when relevant.
        </p>
        {loading ? (
          <p className="text-sm text-[var(--muted)]">Loading…</p>
        ) : (
          <>
            <select
              value={propFirmId}
              onChange={(e) => setPropFirmId(e.target.value)}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2.5 text-sm mb-4"
            >
              <option value="">None (show all firms)</option>
              {PROP_FIRMS.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name} ({f.type})
                </option>
              ))}
            </select>
            {propFirmId && (
              <p className="text-xs text-[var(--muted)] mb-4">
                {PROP_FIRMS.find((f) => f.id === propFirmId)?.notes}
              </p>
            )}
            <button
              onClick={handleSave}
              disabled={saving}
              className="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-dim)] disabled:opacity-50"
            >
              {saving ? "Saving…" : "Save"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
