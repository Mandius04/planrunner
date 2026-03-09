"use client";

import { useSession } from "next-auth/react";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <span className="text-[var(--muted)]">Loading…</span>
      </div>
    );
  }

  if (session) {
    return (
      <div className="min-h-screen flex flex-col">
        <Nav />
        <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8">{children}</main>
        <Footer />
      </div>
    );
  }

  return <>{children}</>;
}
