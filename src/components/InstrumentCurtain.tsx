"use client";

import { INSTRUMENTS } from "@/lib/instruments";

type Props = {
  selectedId?: string;
  onSelect: (id: string) => void;
};

export default function InstrumentCurtain({ selectedId, onSelect }: Props) {
  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4">
      <h3 className="text-sm font-semibold text-[var(--muted)] mb-3 uppercase tracking-wide">
        Instruments
      </h3>
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 scrollbar-thin">
        {INSTRUMENTS.map((i) => (
          <button
            key={i.id}
            type="button"
            onClick={() => onSelect(i.id)}
            className={`flex-shrink-0 whitespace-nowrap rounded-lg border px-4 py-2.5 text-sm font-medium transition-all ${
              selectedId === i.id
                ? "border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent)]"
                : "border-[var(--border)] bg-[var(--card-hover)] hover:border-[var(--muted)] text-[var(--foreground)]"
            }`}
          >
            {i.name}
          </button>
        ))}
      </div>
    </div>
  );
}
