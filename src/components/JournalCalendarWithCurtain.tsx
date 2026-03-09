"use client";

import { useRouter } from "next/navigation";
import JournalCalendar from "@/components/JournalCalendar";
import InstrumentCurtain from "@/components/InstrumentCurtain";

type TradeForCalendar = { pnl: number; exitTime: Date | string };

type Props = {
  trades: TradeForCalendar[];
};

export default function JournalCalendarWithCurtain({ trades }: Props) {
  const router = useRouter();

  return (
    <div className="space-y-6 mb-6">
      <InstrumentCurtain
        selectedId={undefined}
        onSelect={(id) => router.push(`/journal/new?symbol=${encodeURIComponent(id)}`)}
      />
      <JournalCalendar trades={trades} />
    </div>
  );
}
