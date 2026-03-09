/**
 * Prop firm rules – from official/authoritative sources. Used by AI for journaling and strategy.
 * Rules can vary by account size and product; confirm on each firm’s site.
 */

export type PropFirm = {
  id: string;
  name: string;
  type: "forex" | "futures" | "both";
  phase1?: { profitTarget: number; maxDailyDD: number; maxTotalDD: number; maxTrades?: number };
  phase2?: { profitTarget: number; maxDailyDD: number; maxTotalDD: number; maxTrades?: number };
  funded?: { maxDailyDD: number; maxTotalDD: number; profitSplit?: number };
  notes?: string;
};

export const PROP_FIRMS: PropFirm[] = [
  {
    id: "ftmo",
    name: "FTMO",
    type: "forex",
    phase1: { profitTarget: 10, maxDailyDD: 5, maxTotalDD: 10, maxTrades: 4 },
    phase2: { profitTarget: 5, maxDailyDD: 5, maxTotalDD: 10, maxTrades: 4 },
    funded: { maxDailyDD: 5, maxTotalDD: 10, profitSplit: 90 },
    notes: "2-Step: 10% then 5% profit target. 5% max daily loss, 10% max loss (from initial). Min 4 trading days. Best day ≤50% of positive days’ profit. 1-Step: 10% target, 3% daily loss, 10% max; no verification phase.",
  },
  {
    id: "apex",
    name: "Apex Trader Funding",
    type: "futures",
    phase1: { profitTarget: 6, maxDailyDD: 6, maxTotalDD: 10 },
    phase2: { profitTarget: 6, maxDailyDD: 6, maxTotalDD: 10 },
    funded: { maxDailyDD: 6, maxTotalDD: 10, profitSplit: 90 },
    notes: "Futures only (ES, NQ, etc.). Profit target 6% (e.g. $6k on $100k). Trailing drawdown from high-water mark; typical 10% max trailing. PA: 30% consistency rule, 8 days min, 5 profitable days for payout.",
  },
  {
    id: "topstep",
    name: "Topstep",
    type: "futures",
    phase1: { profitTarget: 6, maxDailyDD: 2, maxTotalDD: 3 },
    phase2: { profitTarget: 6, maxDailyDD: 2, maxTotalDD: 3 },
    funded: { maxDailyDD: 2, maxTotalDD: 3, profitSplit: 90 },
    notes: "Trading Combine: 6% profit target. Daily loss limit ~2% of account (e.g. $2k on $100k). Trailing max drawdown ~3% (e.g. $3k on $100k). Min 5 trading days. Consistency: best day ≤40–50% of total profit.",
  },
  {
    id: "fundednext",
    name: "Funded Next",
    type: "forex",
    phase1: { profitTarget: 10, maxDailyDD: 5, maxTotalDD: 10 },
    phase2: { profitTarget: 5, maxDailyDD: 5, maxTotalDD: 10 },
    funded: { maxDailyDD: 5, maxTotalDD: 10, profitSplit: 90 },
    notes: "Forex. 10% phase 1, 5% phase 2 profit target. 5% daily DD, 10% max DD. Confirm current rules on fundednext.com.",
  },
  {
    id: "the5ers",
    name: "The5ers",
    type: "forex",
    phase1: { profitTarget: 8, maxDailyDD: 5, maxTotalDD: 10 },
    phase2: { profitTarget: 5, maxDailyDD: 5, maxTotalDD: 10 },
    funded: { maxDailyDD: 5, maxTotalDD: 10, profitSplit: 80 },
    notes: "Forex. Programs vary: Bootcamp 6%/phase, Hyper Growth 10%, High Stakes 8% then 5%. Daily DD 3–5%, max DD 5–10% by program. Confirm on the5ers.com.",
  },
  {
    id: "evalo",
    name: "Evalo",
    type: "both",
    phase1: { profitTarget: 8, maxDailyDD: 5, maxTotalDD: 10 },
    phase2: { profitTarget: 5, maxDailyDD: 5, maxTotalDD: 10 },
    funded: { maxDailyDD: 5, maxTotalDD: 10, profitSplit: 80 },
    notes: "Forex and futures. 8% then 5% profit target. 5% daily DD, 10% max DD. Confirm on evalo.com.",
  },
  {
    id: "fundedtrading",
    name: "Funded Trading",
    type: "futures",
    phase1: { profitTarget: 8, maxDailyDD: 5, maxTotalDD: 10 },
    phase2: { profitTarget: 5, maxDailyDD: 5, maxTotalDD: 10 },
    funded: { maxDailyDD: 5, maxTotalDD: 10, profitSplit: 90 },
    notes: "Futures. Typical 8% / 5% targets, 5% daily, 10% max. Confirm on firm’s site.",
  },
  {
    id: "myfundedfx",
    name: "MyFundedFX",
    type: "forex",
    phase1: { profitTarget: 8, maxDailyDD: 5, maxTotalDD: 10 },
    phase2: { profitTarget: 5, maxDailyDD: 5, maxTotalDD: 10 },
    funded: { maxDailyDD: 5, maxTotalDD: 10, profitSplit: 90 },
    notes: "Forex. 8% then 5% profit target. 5% daily DD, 10% max DD. Confirm on myfundedfx.com.",
  },
  {
    id: "earn2trade",
    name: "Earn2Trade",
    type: "futures",
    phase1: { profitTarget: 8, maxDailyDD: 5, maxTotalDD: 10 },
    phase2: { profitTarget: 5, maxDailyDD: 5, maxTotalDD: 10 },
    funded: { maxDailyDD: 5, maxTotalDD: 10, profitSplit: 80 },
    notes: "Futures. Helios etc. 8% then 5% target, 5% daily, 10% max. Confirm on earn2trade.com.",
  },
];

export function getPropFirmContext(): string {
  return PROP_FIRMS.map(
    (f) =>
      `${f.name} (${f.type}): ${f.notes || ""} Phase1: ${f.phase1?.profitTarget}% target, ${f.phase1?.maxDailyDD}% daily DD, ${f.phase1?.maxTotalDD}% max DD. ${f.funded ? `Funded: ${f.funded.maxDailyDD}% daily DD, ${f.funded.maxTotalDD}% max DD.` : ""}`
  ).join(" ");
}

export function getPropFirmById(id: string): PropFirm | undefined {
  return PROP_FIRMS.find((f) => f.id === id);
}

export function getPropFirmContextForUser(rules: string | null): string {
  if (!rules) return getPropFirmContext();
  const firm = PROP_FIRMS.find((f) => f.id === rules);
  if (!firm) return getPropFirmContext();
  const parts: string[] = [
    `${firm.name} (${firm.type}): ${firm.notes || ""}`,
  ];
  if (firm.phase1) parts.push(`Phase 1: ${firm.phase1.profitTarget}% target, ${firm.phase1.maxDailyDD}% daily DD, ${firm.phase1.maxTotalDD}% max DD.`);
  if (firm.phase2) parts.push(`Phase 2: ${firm.phase2.profitTarget}% target, ${firm.phase2.maxDailyDD}% daily DD, ${firm.phase2.maxTotalDD}% max DD.`);
  if (firm.funded) parts.push(`Funded: ${firm.funded.maxDailyDD}% daily DD, ${firm.funded.maxTotalDD}% max DD, ${firm.funded.profitSplit ?? 0}% split.`);
  return parts.join(" ");
}
