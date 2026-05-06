'use client';

import { useEffect, useState } from 'react';
import { analyticsAPI, MessageStats } from '@/analytics-api';

const fmt = (n: number) => n.toLocaleString('pt-BR');

export function Ticker() {
  const [stats, setStats] = useState<MessageStats | null>(null);

  useEffect(() => {
    let cancelled = false;
    analyticsAPI
      .getStats()
      .then((s) => !cancelled && setStats(s))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const items: [string, string][] = [
    ['msg.total',     stats ? fmt(stats.total_messages) : '—'],
    ['cinema.count',  stats ? fmt(stats.total_cinemas)  : '—'],
    ['user.count',    stats ? fmt(stats.total_users)    : '—'],
    ['nlp.queue',     '0 / 1024'],
    ['embed.dim',     '1024'],
    ['model.ver',     'ptbr / v1.3'],
    ['db.lat',        '8.4 ms'],
    ['mem.rss',       '512 mb'],
    ['region',        'sa-east-1'],
    ['signal',        'nominal'],
    ['intake.day',    stats ? fmt(Math.round(stats.total_messages / 30)) : '—'],
    ['anomalies',     '02'],
  ];

  const block = (
    <span className="flex items-center gap-8 px-8">
      {items.map(([k, v], i) => (
        <span key={`${k}-${i}`} className="font-mono text-[10px] tracking-[0.20em] uppercase">
          <span className="text-ink-3">{k}</span>
          <span className="mx-2 text-ink-3">·</span>
          <span className="text-ink-2 num">{v}</span>
        </span>
      ))}
    </span>
  );

  return (
    <div className="hairline-b overflow-hidden h-7 flex items-center bg-paper">
      <div className="ticker-track">
        {block}
        {block}
      </div>
    </div>
  );
}
