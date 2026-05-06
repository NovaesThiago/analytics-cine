'use client';

import { useEffect, useMemo, useState } from 'react';
import { analyticsAPI, UserRow } from '@/analytics-api';
import { PageHeader } from '../_ui/PageHeader';
import { Plate } from '../_ui/Plate';
import { Status, Tag } from '../_ui/Status';

export default function UsersPage() {
  const [rows, setRows] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | UserRow['status']>('all');
  const [pendingId, setPendingId] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    analyticsAPI.getUsersFull().then((r) => {
      setRows(r);
      setLoading(false);
    });
  }, []);

  const filtered = useMemo(() => {
    const norm = q.trim().toLowerCase();
    return rows.filter(
      (r) =>
        (statusFilter === 'all' || r.status === statusFilter) &&
        (norm === '' || r.handle.toLowerCase().includes(norm) || r.user_id.includes(norm)),
    );
  }, [rows, q, statusFilter]);

  const counts = useMemo(() => {
    const c: Record<string, number> = {
      all: rows.length,
      active: 0,
      banned: 0,
      opted_out: 0,
    };
    rows.forEach((r) => (c[r.status]++));
    return c;
  }, [rows]);

  async function act(id: string, action: 'ban' | 'unban' | 'opt_out') {
    setPendingId(id);
    await analyticsAPI.userAction(id, action);
    setRows((prev) =>
      prev.map((u) =>
        u.user_id === id
          ? {
              ...u,
              status: action === 'ban' ? 'banned' : action === 'opt_out' ? 'opted_out' : 'active',
            }
          : u,
      ),
    );
    setPendingId(null);
  }

  return (
    <div>
      <PageHeader
        index="11 · users"
        title="Usuários."
        caption="Contribuidores únicos por cinema. Banir interrompe coleta. Opt-out preserva os dados mas para nova ingestão."
        actions={
          <div className="flex gap-3">
            <Tag>{counts.all} total</Tag>
            <Tag accent>{counts.banned} banned</Tag>
          </div>
        }
      />

      {/* Status tabs */}
      <div className="mb-4 flex flex-wrap items-center gap-x-6 gap-y-2 border-y border-rule py-3">
        {(['all', 'active', 'banned', 'opted_out'] as const).map((s) => {
          const active = statusFilter === s;
          return (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`flex items-baseline gap-2 font-mono text-[10px] tracking-[0.22em] uppercase transition-colors ${
                active ? 'text-accent' : 'text-ink-2 hover:text-ink'
              }`}
            >
              <span
                className={`dot ${
                  s === 'banned'
                    ? 'dot-alert'
                    : s === 'opted_out'
                      ? 'dot-warn'
                      : s === 'active'
                        ? 'dot-ok'
                        : 'dot-idle'
                }`}
              />
              <span>{s}</span>
              <span className="tabular text-ink-3">{String(counts[s] ?? 0).padStart(2, '0')}</span>
            </button>
          );
        })}
        <input
          type="search"
          placeholder="search · @handle or id"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="ml-auto min-w-[220px]"
        />
      </div>

      <Plate variant="paper" title="contributors" index="U·01" meta={`${filtered.length} rows`} bodyClassName="p-0">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-paper-2/50">
                <Th w="36">№</Th>
                <Th>handle · id</Th>
                <Th>cinema</Th>
                <Th align="right">msg</Th>
                <Th align="right">sentiment</Th>
                <Th align="right">first seen</Th>
                <Th align="right">last seen</Th>
                <Th>status</Th>
                <Th align="right">actions</Th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={9} className="text-center py-12 font-mono text-[10px] tracking-[0.22em] uppercase text-ink-3">
                    — loading —
                  </td>
                </tr>
              )}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={9} className="text-center py-12 font-mono text-[10px] tracking-[0.22em] uppercase text-ink-3">
                    — no matches —
                  </td>
                </tr>
              )}
              {!loading &&
                filtered.map((u, i) => (
                  <tr key={u.user_id} className="hairline-b">
                    <Td mono>{String(i + 1).padStart(2, '0')}</Td>
                    <Td>
                      <div className="text-[13px] tracking-tight text-ink">{u.handle}</div>
                      <div className="font-mono text-[10px] tabular text-ink-3">id {u.user_id}</div>
                    </Td>
                    <Td mono>{u.cinema_id}</Td>
                    <Td align="right" mono>
                      {u.message_count.toLocaleString('pt-BR')}
                    </Td>
                    <Td align="right" mono>
                      <span className={u.avg_sentiment < 0 ? 'text-alert' : 'text-ok'}>
                        {u.avg_sentiment >= 0 ? '+' : ''}
                        {u.avg_sentiment.toFixed(2)}
                      </span>
                    </Td>
                    <Td align="right" mono>
                      {new Date(u.first_seen).toLocaleDateString('pt-BR')}
                    </Td>
                    <Td align="right" mono>
                      {new Date(u.last_seen).toLocaleDateString('pt-BR')}
                    </Td>
                    <Td>
                      <Status
                        kind={u.status === 'banned' ? 'alert' : u.status === 'opted_out' ? 'warn' : 'ok'}
                        label={u.status.replace('_', ' ')}
                      />
                    </Td>
                    <Td align="right">
                      <div className="flex justify-end gap-1.5">
                        {u.status === 'active' && (
                          <button
                            disabled={pendingId === u.user_id}
                            onClick={() => act(u.user_id, 'ban')}
                            className="font-mono text-[10px] tracking-[0.22em] uppercase text-ink-3 hover:text-alert transition-colors px-1.5 py-0.5 border border-rule"
                          >
                            ban
                          </button>
                        )}
                        {u.status === 'banned' && (
                          <button
                            disabled={pendingId === u.user_id}
                            onClick={() => act(u.user_id, 'unban')}
                            className="font-mono text-[10px] tracking-[0.22em] uppercase text-accent hover:text-ink transition-colors px-1.5 py-0.5 border border-accent"
                          >
                            unban
                          </button>
                        )}
                        {u.status !== 'opted_out' && u.status !== 'banned' && (
                          <button
                            disabled={pendingId === u.user_id}
                            onClick={() => act(u.user_id, 'opt_out')}
                            className="font-mono text-[10px] tracking-[0.22em] uppercase text-ink-3 hover:text-warn transition-colors px-1.5 py-0.5 border border-rule"
                          >
                            opt-out
                          </button>
                        )}
                      </div>
                    </Td>
                  </tr>
                ))}
            </tbody>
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
      className={`py-3 px-3 align-top text-[12.5px] ${align === 'right' ? 'text-right' : 'text-left'} ${
        mono ? 'font-mono text-[11px] tabular text-ink-2' : ''
      }`}
    >
      {children}
    </td>
  );
}
