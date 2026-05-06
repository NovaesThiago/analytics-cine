'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

type Item = [href: string, num: string, label: string];

const groups: { label: string; items: Item[] }[] = [
  {
    label: 'Analytics',
    items: [
      ['/',            '01', 'Overview'],
      ['/sentiment',   '02', 'Sentiment'],
      ['/topics',      '03', 'Topics'],
      ['/movies',      '04', 'Movies'],
      ['/predictions', '05', 'Predictions'],
      ['/search',      '06', 'Search'],
    ],
  },
  {
    label: 'Operations',
    items: [
      ['/health',     '07', 'Health & NLP'],
      ['/moderation', '08', 'Moderation'],
      ['/exports',    '09', 'Exports'],
    ],
  },
  {
    label: 'Governance',
    items: [
      ['/cinemas', '10', 'Cinemas'],
      ['/users',   '11', 'Users'],
      ['/audit',   '12', 'Audit log'],
      ['/config',  '13', 'Configuration'],
    ],
  },
];

function isActive(path: string, href: string) {
  if (href === '/') return path === '/';
  return path === href || path.startsWith(href + '/');
}

export function Sidebar() {
  const path = usePathname();

  return (
    <aside className="fixed left-0 top-0 bottom-0 w-[232px] border-r border-rule bg-paper-2/40 flex flex-col z-40">
      {/* Wordmark */}
      <div className="px-6 pt-7 pb-5 hairline-b">
        <div className="flex items-baseline justify-between">
          <span className="sigil text-[28px] leading-none tracking-tight">acb<span className="text-accent">.</span></span>
          <span className="font-mono text-[9px] tracking-[0.22em] text-ink-3 uppercase">v1·0</span>
        </div>
        <div className="mt-2 font-mono text-[9.5px] tracking-[0.22em] text-ink-3 uppercase">
          analytics cine bot
        </div>
        <div className="mt-0.5 font-mono text-[9.5px] tracking-[0.22em] text-ink-2 uppercase">
          operations console
        </div>
      </div>

      {/* Live status block */}
      <div className="px-6 py-4 hairline-b">
        <div className="flex items-center gap-2">
          <span className="dot dot-ok blip" />
          <span className="font-mono text-[10px] tracking-[0.18em] uppercase">bot · online</span>
        </div>
        <div className="mt-2.5 font-mono text-[10px] leading-[1.55] text-ink-3">
          <Row k="worker.lat" v="142 ms" />
          <Row k="queue"       v="0 / 1024" />
          <Row k="uptime"      v="18d 04h" />
          <Row k="model"       v="ptbr/v1.3" />
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4">
        {groups.map((g, gi) => (
          <div key={g.label} className={`px-6 ${gi === 0 ? 'mt-0' : 'mt-6'}`}>
            <div className="flex items-center justify-between mb-2.5">
              <span className="font-mono text-[9.5px] tracking-[0.26em] text-ink-3 uppercase">
                {g.label}
              </span>
              <span className="font-mono text-[9px] text-ink-3">
                {String(gi + 1).padStart(2, '0')}
              </span>
            </div>
            <ul>
              {g.items.map(([href, num, label]) => {
                const active = isActive(path, href);
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      className={`group relative flex items-baseline gap-3 py-1.5 ${
                        active ? '' : 'hover:bg-paper-3/40'
                      } transition-colors`}
                    >
                      {active && (
                        <span className="absolute left-[-24px] top-0 bottom-0 w-[2px] bg-accent" />
                      )}
                      <span className={`font-mono text-[10px] tabular w-5 ${active ? 'text-accent' : 'text-ink-3'}`}>
                        {num}
                      </span>
                      <span className={`text-[13px] tracking-tight ${active ? 'text-ink' : 'text-ink-2 group-hover:text-ink'}`}>
                        {label}
                      </span>
                      {active && (
                        <span className="ml-auto font-mono text-[9px] tracking-[0.22em] uppercase text-accent">
                          active
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="px-6 py-4 hairline">
        <div className="font-mono text-[9px] tracking-[0.20em] uppercase leading-[1.7] text-ink-3">
          <Row k="env" v="production" />
          <Row k="db"  v="pg-rio-01" />
          <Row k="rgn" v="sa-east-1" />
        </div>
      </div>
    </aside>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-baseline justify-between gap-2">
      <span className="text-ink-3">{k}</span>
      <span className="text-ink-2 num normal-case tracking-normal">{v}</span>
    </div>
  );
}
