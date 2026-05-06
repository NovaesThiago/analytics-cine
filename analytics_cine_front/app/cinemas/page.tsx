'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { analyticsAPI, CinemaRow } from '@/analytics-api';
import { PageHeader } from '../_ui/PageHeader';
import { Plate } from '../_ui/Plate';
import { Status, Tag } from '../_ui/Status';

type Sort = 'msgs' | 'users' | 'sent' | 'last';

export default function CinemasPage() {
  const [rows, setRows] = useState<CinemaRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<Sort>('msgs');
  const [showInactive, setShowInactive] = useState(true);

  useEffect(() => {
    setLoading(true);
    analyticsAPI.getCinemasFull().then((r) => {
      setRows(r);
      setLoading(false);
    });
  }, []);

  const filtered = useMemo(() => {
    const norm = q.trim().toLowerCase();
    let out = rows.filter(
      (r) =>
        (showInactive || r.active) &&
        (norm === '' ||
          r.name.toLowerCase().includes(norm) ||
          r.cinema_id.includes(norm) ||
          (r.city ?? '').toLowerCase().includes(norm)),
    );
    out = out.slice().sort((a, b) => {
      switch (sort) {
        case 'msgs':
          return b.message_count - a.message_count;
        case 'users':
          return b.unique_users - a.unique_users;
        case 'sent':
          return b.avg_sentiment - a.avg_sentiment;
        case 'last':
          return new Date(b.last_message_at).getTime() - new Date(a.last_message_at).getTime();
      }
    });
    return out;
  }, [rows, q, sort, showInactive]);

  const totals = useMemo(
    () => ({
      msgs: rows.reduce((s, r) => s + r.message_count, 0),
      users: rows.reduce((s, r) => s + r.unique_users, 0),
      active: rows.filter((r) => r.active).length,
    }),
    [rows],
  );

  return (
    <div>
      <PageHeader
        index="10 · cinemas"
        title="Catálogo."
        caption="Cinemas registrados · status, engajamento, sentimento. Clique numa linha para ver o perfil."
        actions={
          <div className="flex items-end gap-3">
            <Tag>{rows.length} total</Tag>
            <Tag accent={true}>{totals.active} active</Tag>
          </div>
        }
      />

      {/* Filter row */}
      <div className="mb-4 grid grid-cols-1 md:grid-cols-[1fr_auto_auto] gap-x-8 gap-y-3 items-end border-y border-rule py-4">
        <label className="flex flex-col">
          <span className="font-mono text-[9.5px] tracking-[0.22em] uppercase text-ink-3 mb-1">
            search
          </span>
          <input
            type="search"
            placeholder="name · city · chat_id"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </label>

        <label className="flex flex-col">
          <span className="font-mono text-[9.5px] tracking-[0.22em] uppercase text-ink-3 mb-1">
            sort
          </span>
          <select value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
            <option value="msgs">msg count ↓</option>
            <option value="users">unique users ↓</option>
            <option value="sent">sentiment ↓</option>
            <option value="last">last message ↓</option>
          </select>
        </label>

        <label className="flex items-center gap-2 pb-1.5">
          <input
            type="checkbox"
            checked={showInactive}
            onChange={(e) => setShowInactive(e.target.checked)}
            className="appearance-none w-3 h-3 border border-ink-3 checked:bg-accent checked:border-accent"
          />
          <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-ink-2">
            show inactive
          </span>
        </label>
      </div>

      <Plate variant="paper" title="registered" index="C·01" meta={`${filtered.length} rows`} bodyClassName="p-0">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-paper-2/50">
                <Th w="36">№</Th>
                <Th>name · chat_id</Th>
                <Th>city</Th>
                <Th align="right">msg.count</Th>
                <Th align="right">users</Th>
                <Th align="right">sentiment</Th>
                <Th align="right">last seen</Th>
                <Th>status</Th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={8} className="text-center py-12 font-mono text-[10px] tracking-[0.22em] uppercase text-ink-3">
                    — loading —
                  </td>
                </tr>
              )}
              {!loading &&
                filtered.map((r, i) => (
                  <tr key={r.cinema_id} className="hairline-b hover:bg-paper-2/40 transition-colors group">
                    <Td mono>{String(i + 1).padStart(2, '0')}</Td>
                    <Td>
                      <Link href={`/cinemas/${encodeURIComponent(r.cinema_id)}`} className="block group">
                        <div className="text-[13px] tracking-tight text-ink group-hover:text-accent transition-colors">
                          {r.name}
                        </div>
                        <div className="font-mono text-[10px] text-ink-3 tabular">{r.cinema_id}</div>
                      </Link>
                    </Td>
                    <Td>
                      <span className="font-mono text-[11px] text-ink-2">{r.city ?? '—'}</span>
                    </Td>
                    <Td align="right" mono>
                      {r.message_count.toLocaleString('pt-BR')}
                    </Td>
                    <Td align="right" mono>
                      {r.unique_users.toLocaleString('pt-BR')}
                    </Td>
                    <Td align="right">
                      <SentimentBar value={r.avg_sentiment} />
                    </Td>
                    <Td align="right" mono>
                      {relTime(r.last_message_at)}
                    </Td>
                    <Td>
                      {r.active ? (
                        <Status kind="ok" label="active" />
                      ) : (
                        <Status kind="idle" label="inactive" />
                      )}
                    </Td>
                  </tr>
                ))}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-center py-12 font-mono text-[10px] tracking-[0.22em] uppercase text-ink-3">
                    — no matches —
                  </td>
                </tr>
              )}
            </tbody>
            {!loading && filtered.length > 0 && (
              <tfoot>
                <tr className="hairline-strong">
                  <td colSpan={3} className="py-3 px-3 font-mono text-[10px] tracking-[0.22em] uppercase text-ink-3">
                    Σ totals
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-[11.5px] tabular text-ink">
                    {filtered.reduce((s, r) => s + r.message_count, 0).toLocaleString('pt-BR')}
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-[11.5px] tabular text-ink">
                    {filtered.reduce((s, r) => s + r.unique_users, 0).toLocaleString('pt-BR')}
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-[11.5px] tabular text-ink-3">
                    avg{' '}
                    {(
                      filtered.reduce((s, r) => s + r.avg_sentiment, 0) /
                      Math.max(1, filtered.length)
                    ).toFixed(3)}
                  </td>
                  <td colSpan={2} />
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </Plate>
    </div>
  );
}

function Th({
  children,
  align = 'left',
  w,
}: {
  children: React.ReactNode;
  align?: 'left' | 'right';
  w?: string;
}) {
  return (
    <th
      style={{ width: w }}
      className={`font-mono text-[9.5px] tracking-[0.22em] uppercase text-ink-3 py-3 px-3 hairline-b ${
        align === 'right' ? 'text-right' : 'text-left'
      }`}
    >
      {children}
    </th>
  );
}

function Td({
  children,
  mono,
  align = 'left',
}: {
  children: React.ReactNode;
  mono?: boolean;
  align?: 'left' | 'right';
}) {
  return (
    <td
      className={`py-3 px-3 align-top text-[12.5px] ${
        align === 'right' ? 'text-right' : 'text-left'
      } ${mono ? 'font-mono text-[11px] tabular text-ink-2' : ''}`}
    >
      {children}
    </td>
  );
}

function SentimentBar({ value }: { value: number }) {
  const v = Math.max(-1, Math.min(1, value));
  const isNeg = v < 0;
  return (
    <div className="inline-flex items-center gap-2 justify-end">
      <span className="relative w-16 h-[3px] bg-rule">
        <span className="absolute top-0 bottom-0 left-1/2 w-px bg-ink-3" />
        <span
          className="absolute top-0 bottom-0"
          style={{
            left: isNeg ? `${50 + v * 50}%` : '50%',
            width: `${Math.abs(v) * 50}%`,
            background: isNeg ? 'var(--color-alert)' : 'var(--color-ok)',
          }}
        />
      </span>
      <span className={`font-mono text-[10.5px] tabular ${isNeg ? 'text-alert' : 'text-ok'}`}>
        {v >= 0 ? '+' : ''}
        {v.toFixed(2)}
      </span>
    </div>
  );
}

function relTime(iso: string): string {
  const ms = Date.now() - new Date(iso).getTime();
  const m = Math.floor(ms / 60_000);
  if (m < 1) return 'now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}
