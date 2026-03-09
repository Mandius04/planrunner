"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import Logo from "./Logo";
import {
  PlanIcon,
  JournalIcon,
  MarketIcon,
  ReviewIcon,
  ChatIcon,
  StrategyIcon,
  GoalIcon,
  CalendarIcon,
} from "./icons/FeatureIcons";

const curtainNav = [
  { href: "/plans", label: "Plans", icon: PlanIcon },
  { href: "/journal", label: "Journal", icon: JournalIcon },
  { href: "/market", label: "Market", icon: MarketIcon },
  { href: "/calendar", label: "News calendar", icon: CalendarIcon },
  { href: "/review", label: "Review", icon: ReviewIcon },
  { href: "/chat", label: "Chat", icon: ChatIcon },
  { href: "/analyze", label: "Strategy", icon: StrategyIcon },
  { href: "/goals", label: "Goals", icon: GoalIcon },
];

export default function Nav() {
  const path = usePathname();
  const [curtainOpen, setCurtainOpen] = useState(false);

  return (
    <>
      <header className="border-b border-[var(--border)] bg-[var(--card)]/80 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 gap-4">
          <Link href="/dashboard" className="flex items-center gap-2 text-lg font-semibold text-[var(--accent)] shrink-0">
            <Logo className="w-7 h-7" />
            <span className="whitespace-nowrap">PlanRunner</span>
          </Link>
          <nav className="flex items-center gap-3 min-w-0">
            <Link
              href="/dashboard"
              className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg transition-colors ${
                path === "/dashboard" ? "text-[var(--accent)] bg-[var(--accent)]/10" : "text-[var(--muted)] hover:text-[var(--foreground)]"
              }`}
            >
              <span className="whitespace-nowrap">Dashboard</span>
            </Link>
            <button
              type="button"
              onClick={() => setCurtainOpen(true)}
              className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--border)]/50 transition-colors"
              aria-label="Open menu"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
              <span className="whitespace-nowrap">Menu</span>
            </button>
            <span className="w-px h-5 bg-[var(--border)]" aria-hidden />
            <Link
              href="/billing"
              className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg transition-colors ${
                path === "/billing" ? "text-[var(--accent)]" : "text-[var(--muted)] hover:text-[var(--foreground)]"
              }`}
              title="Billing"
            >
              <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
              </svg>
              <span className="whitespace-nowrap">Billing</span>
            </Link>
            <Link
              href="/settings"
              className={`flex items-center gap-1.5 p-1.5 rounded-lg transition-colors ${
                path === "/settings" ? "text-[var(--accent)]" : "text-[var(--muted)] hover:text-[var(--foreground)]"
              }`}
              title="Settings"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </Link>
            <button
              onClick={() => signOut({ callbackUrl: "/" })}
              className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm text-[var(--muted)] hover:text-[var(--danger)] hover:bg-[var(--danger)]/10 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              <span className="whitespace-nowrap">Sign out</span>
            </button>
          </nav>
        </div>
      </header>

      {/* Curtain menu */}
      <div
        className={`fixed inset-0 z-50 transition-opacity duration-200 ${
          curtainOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        aria-hidden={!curtainOpen}
      >
        <button
          type="button"
          onClick={() => setCurtainOpen(false)}
          className="absolute inset-0 bg-black/40"
          aria-label="Close menu"
        />
        <aside
          className={`absolute top-0 right-0 h-full w-full max-w-sm bg-[var(--card)] border-l border-[var(--border)] shadow-xl flex flex-col transition-transform duration-200 ease-out ${
            curtainOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between px-4 h-14 border-b border-[var(--border)]">
            <span className="font-semibold text-[var(--foreground)]">Menu</span>
            <button
              type="button"
              onClick={() => setCurtainOpen(false)}
              className="p-2 rounded-lg text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--border)]/50"
              aria-label="Close menu"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <nav className="p-4 flex flex-col gap-1 overflow-auto">
            {curtainNav.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setCurtainOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
                  path === href || path.startsWith(href + "/")
                    ? "bg-[var(--accent)]/10 text-[var(--accent)]"
                    : "text-[var(--foreground)] hover:bg-[var(--border)]/50"
                }`}
              >
                <span className="inline-flex shrink-0 opacity-90"><Icon /></span>
                <span className="whitespace-nowrap">{label}</span>
              </Link>
            ))}
          </nav>
        </aside>
      </div>
    </>
  );
}
