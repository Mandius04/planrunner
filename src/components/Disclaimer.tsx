import Link from "next/link";

type Props = {
  variant?: "footer" | "inline" | "banner";
};

export default function Disclaimer({ variant = "inline" }: Props) {
  const text = "Not financial advice. Trading involves substantial risk. Past performance is not indicative of future results. For educational use only.";
  const link = <Link href="/disclaimer" className="text-[var(--accent)] hover:underline">full disclaimer</Link>;

  if (variant === "footer") {
    return (
      <p className="text-xs text-[var(--muted)] mt-4 max-w-lg">
        {text} See our {link} and terms of use.
      </p>
    );
  }

  if (variant === "banner") {
    return (
      <div className="rounded-lg border border-[var(--border)]/60 bg-[var(--card)]/60 px-4 py-2 text-xs text-[var(--muted)]">
        <strong className="text-[var(--foreground)]/80">Disclaimer:</strong> {text}
        {" "}
        <Link href="/disclaimer" className="text-[var(--accent)] hover:underline">Full disclaimer</Link>
      </div>
    );
  }

  return (
    <p className="text-xs text-[var(--muted)]">
      <strong className="text-[var(--foreground)]/70">Disclaimer:</strong> {text}
      {" "}
      <Link href="/disclaimer" className="text-[var(--accent)] hover:underline">Full disclaimer</Link>
    </p>
  );
}
