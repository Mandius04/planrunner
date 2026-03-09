"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import InstrumentCurtain from "@/components/InstrumentCurtain";
import TradeForm from "@/components/TradeForm";

type Plan = { id: string; name: string };

export default function JournalNewClient({ plans }: { plans: Plan[] }) {
  const searchParams = useSearchParams();
  const symbolFromUrl = searchParams.get("symbol") ?? "";
  const [selectedSymbol, setSelectedSymbol] = useState(symbolFromUrl);

  useEffect(() => {
    if (symbolFromUrl) setSelectedSymbol(symbolFromUrl);
  }, [symbolFromUrl]);

  return (
    <div className="space-y-6">
      <InstrumentCurtain selectedId={selectedSymbol || undefined} onSelect={setSelectedSymbol} />
      <TradeForm plans={plans} selectedSymbol={selectedSymbol} />
    </div>
  );
}
