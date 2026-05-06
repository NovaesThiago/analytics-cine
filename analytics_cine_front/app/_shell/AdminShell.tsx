'use client';

import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { Ticker } from './Ticker';

export function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex bg-paper text-ink">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 ml-[232px]">
        <Topbar />
        <Ticker />
        <main className="flex-1 px-10 py-12 reveal">
          <div className="max-w-[1280px] mx-auto">{children}</div>
        </main>
        <footer className="hairline px-10 py-5 flex items-center justify-between font-mono text-[10px] tracking-[0.22em] uppercase text-ink-3">
          <span>
            ACB · OPERATIONS · v1.0.0 · BUILD <span className="text-ink-2">a4f9c2</span>
          </span>
          <span className="flex items-center gap-3">
            <span>São Paulo · UTC-03</span>
            <span className="text-ink-3">/</span>
            <span>© 2025 / 2026</span>
          </span>
        </footer>
      </div>
    </div>
  );
}
