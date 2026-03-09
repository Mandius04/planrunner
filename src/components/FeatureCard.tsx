import Link from "next/link";

type Props = {
  href: string;
  icon: React.ReactNode;
  title: string;
  description: string;
  accent?: boolean;
};

export default function FeatureCard({ href, icon, title, description, accent }: Props) {
  return (
    <Link
      href={href}
      className={`block rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 hover:bg-[var(--card-hover)] transition-colors ${
        accent ? "border-[var(--accent)]/30" : ""
      }`}
    >
      <div className={`mb-3 inline-flex rounded-lg p-2 ${accent ? "bg-[var(--accent)]/15 text-[var(--accent)]" : "bg-[var(--border)]/40 text-[var(--accent)]"}`}>
        {icon}
      </div>
      <h3 className="font-semibold text-[var(--foreground)]">{title}</h3>
      <p className="text-sm text-[var(--muted)] mt-0.5">{description}</p>
    </Link>
  );
}
