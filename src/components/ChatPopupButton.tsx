"use client";

export default function ChatPopupButton() {
  return (
    <button
      type="button"
      onClick={() => window.open("/chat", "strategy-chat", "width=420,height=620,scrollbars=yes,resizable=yes")}
      className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] px-5 py-2.5 hover:bg-[var(--card)] hover:border-[var(--muted)] transition-colors"
    >
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
      </svg>
      Chat
    </button>
  );
}
