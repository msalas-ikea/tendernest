"use client";

import Link from "next/link";
import { useRef } from "react";

export function HamburgerMenu() {
  const detailsRef = useRef<HTMLDetailsElement>(null);

  function close() {
    if (detailsRef.current) {
      detailsRef.current.open = false;
    }
  }

  return (
    <details ref={detailsRef} className="relative">
      <summary className="flex h-11 w-11 cursor-pointer list-none items-center justify-center rounded-full border border-[color:var(--border)] bg-white text-[color:var(--accent-strong)] transition hover:border-[color:var(--accent)] hover:bg-[color:var(--surface)]">
        <span className="sr-only">Open menu</span>
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" className="pointer-events-none">
          <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </summary>
      <nav className="absolute right-0 z-20 mt-3 min-w-44 rounded-2xl border border-[color:var(--border)] bg-white p-2 shadow-[var(--shadow)]">
        <Link href="/chat" onClick={close} className="block rounded-xl px-4 py-2.5 text-sm font-medium text-[color:var(--foreground)] transition hover:bg-[color:var(--surface)]">
          Chat
        </Link>
        <Link href="/history" onClick={close} className="mt-1 block rounded-xl px-4 py-2.5 text-sm font-medium text-[color:var(--foreground)] transition hover:bg-[color:var(--surface)]">
          History
        </Link>
        <Link href="/settings" onClick={close} className="mt-1 block rounded-xl px-4 py-2.5 text-sm font-medium text-[color:var(--foreground)] transition hover:bg-[color:var(--surface)]">
          Settings
        </Link>
        <Link href="/about" onClick={close} className="mt-1 block rounded-xl px-4 py-2.5 text-sm font-medium text-[color:var(--foreground)] transition hover:bg-[color:var(--surface)]">
          About
        </Link>
      </nav>
    </details>
  );
}
