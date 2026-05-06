'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useTheme } from '../theme-provider';

const titles: Record<string, [string, string]> = {
  '/':            ['01', 'overview'],
  '/sentiment':   ['02', 'sentiment'],
  '/topics':      ['03', 'topics'],
  '/movies':      ['04', 'movies · buzz'],
  '/predictions': ['05', 'predictions'],
  '/search':      ['06', 'semantic search'],
  '/health':      ['07', 'health & nlp pipeline'],
  '/moderation':  ['08', 'moderation'],
  '/exports':     ['09', 'exports & reports'],
  '/cinemas':     ['10', 'cinemas'],
  '/users':       ['11', 'users'],
  '/audit':       ['12', 'audit log'],
  '/config':      ['13', 'configuration'],
};

function matchTitle(path: string): [string, string] {
  if (path === '/') return titles['/'];
  const hit = Object.keys(titles)
    .filter((k) => k !== '/')
    .sort((a, b) => b.length - a.length)
    .find((k) => path.startsWith(k));
  return hit ? titles[hit] : ['—', path];
}

export function Topbar() {
  const path = usePathname();
  const { theme, toggleTheme } = useTheme();

  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const [num, name] = matchTitle(path);

  const time = now
    ? now.toLocaleTimeString('pt-BR', {
        hour12: false,
        timeZone: 'America/Sao_Paulo',
      })
    : '--:--:--';
  const date = now
    ? now
        .toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        })
        .toUpperCase()
    : '— — —';

  return (
    <header className="h-14 hairline-b flex items-center px-10 gap-8 bg-paper">
      {/* Breadcrumb */}
      <div className="flex items-baseline gap-3 min-w-0">
        <span className="font-mono text-[10px] tracking-[0.26em] text-ink-3 uppercase">
          § index
        </span>
        <span className="font-mono text-[10px] text-ink-3">›</span>
        <span className="font-mono text-[10px] tracking-[0.26em] uppercase truncate">
          <span className="text-accent">{num}</span>
          <span className="mx-2 text-ink-3">·</span>
          <span className="text-ink">{name}</span>
        </span>
      </div>

      {/* Fault counter */}
      <div className="ml-6 hidden md:flex items-center gap-2 font-mono text-[10px] tracking-[0.22em] uppercase text-ink-3">
        <span className="dot dot-warn" />
        <span>2 alarms</span>
        <span className="text-ink-3">/</span>
        <span className="dot dot-ok" />
        <span>nominal</span>
      </div>

      <div className="ml-auto flex items-center gap-6">
        <div className="font-mono text-[10px] tracking-[0.20em] uppercase text-ink-3 num">
          <span className="text-ink-2">{time}</span>
          <span className="mx-2">·</span>
          <span>{date}</span>
          <span className="mx-2">·</span>
          <span>BRT</span>
        </div>

        <button
          onClick={toggleTheme}
          className="font-mono text-[10px] tracking-[0.22em] uppercase text-ink-2 hover:text-accent transition-colors"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? '☼ light' : '☽ dark'}
        </button>
      </div>
    </header>
  );
}
