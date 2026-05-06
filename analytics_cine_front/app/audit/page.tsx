'use client';

import { useEffect, useMemo, useState } from 'react';
import { analyticsAPI, AuditEntry } from '@/analytics-api';
import { PageHeader } from '../_ui/PageHeader';
import { Plate } from '../_ui/Plate';
import { Tag } from '../_ui/Status';

const ACTION_KIND: Record<string, 'config' | 'mod' | 'gov' | 'sys'> = {
  'config.update':    'config',
  'moderation.hide':  'mod',
  'user.ban':         'gov',
  'cinema.toggle':    'gov',
  'predictions.run':  'sys',
  'topic.merge':      'gov',
};

export default function AuditPage() {
  const [rows, setRows] = useState<AuditEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [actorFilter, setActorFilter] = useState<string>('all');

  useEffect(() => {
    setLoading(true);
    analyticsAPI.getAudit().then((r) => {
      setRows(r);
      setLoading(false);
    });
  }, []);

  const actors = useMemo(() => Array.from(new Set(rows.map((r) => r.actor))), [rows]);

  const filtered = useMemo(() => {
    const norm = q.trim().toLowerCase();
    return rows.filter(
      (r) =>
        (actorFilter === 'all' || r.actor === actorFilter) &&
        (norm === '' ||
          r.action.toLowerCase().includes(norm) ||
          r.scope.toLowerCase().includes(norm) ||
          r.actor.toLowerCase().includes(norm)),
    );
  }, [rows, q, actorFilter]);

  return (
    <div>
      <PageHeader
        index="12 · audit"
        title="Audit log."
        caption="Trilha imutável de ações administrativas. Use para rastrear quem mudou o quê e quando."
        actions={<Tag>{rows.length} entries</Tag>}
      />

      <div className="mb-4 grid grid-cols-1 md:grid-cols-[1fr_auto_auto] gap-x-8 gap-y-3 items-end border-y border-rule py-4">
        <label className="flex flex-col">
          <span className="font-mono text-[9.5px] tracking-[0.22em] uppercase text-ink-3 mb-1">
            search
          </span>
          <input
            type="search"
            placeholder="action · scope · actor"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </label>

        <label className="flex flex-col">
          <span className="font-mono text-[9.5px] tracking-[0.22em] uppercase text-ink-3 mb-1">
            actor
          </span>
          <select value={actorFilter} onChange={(e) => setActorFilter(e.target.value)}>
            <option value="all">all</option>
            {actors.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </label>

        <button className="btn">export csv</button>
      </div>

      <Plate variant="paper" title="ledger" index="A·01" meta={`${filtered.length} rows`} bodyClassName="p-0">
        <ol className="divide-y divide-[var(--color-rule)]">
          {loading && (
            <li className="py-12 text-center font-mono text-[10px] tracking-[0.22em] uppercase text-ink-3">
              — loading —
            </li>
          )}
          {!loading && filtered.length === 0 && (
            <li className="py-12 text-center font-mono text-[10px] tracking-[0.22em] uppercase text-ink-3">
              — no entries —
            </li>
          )}
          {!loading &&
            filtered.map((e, i) => {
              const kind = ACTION_KIND[e.action] ?? 'sys';
              const tone =
                kind === 'mod' ? 'text-warn' : kind === 'gov' ? 'text-accent' : kind === 'config' ? 'text-ok' : 'text-ink-3';
              return (
                <li key={e.id} className="reveal" style={{ animationDelay: `${i * 25}ms` }}>
                  <div className="grid grid-cols-[60px_140px_180px_1fr_140px] gap-4 px-5 py-3 items-baseline hover:bg-paper-2/40 transition-colors">
                    <span className="font-mono text-[10.5px] tabular text-ink-3">
                      #{String(rows.findIndex((r) => r.id === e.id) + 1).padStart(4, '0')}
                    </span>
                    <span className="font-mono text-[10.5px] tabular text-ink-2">
                      {new Date(e.ts).toLocaleString('pt-BR', { hour12: false })}
                    </span>
                    <span className="font-mono text-[11px] text-ink truncate">
                      {e.actor}
                    </span>
                    <span className="font-mono text-[11px] truncate">
                      <span className={tone}>{e.action}</span>
                      <span className="text-ink-3"> · </span>
                      <span className="text-ink-2">{e.scope}</span>
                      {(e.before || e.after) && (
                        <span className="text-ink-3 ml-2">
                          [{e.before ?? '—'} → <span className="text-ink">{e.after ?? '—'}</span>]
                        </span>
                      )}
                    </span>
                    <span className="font-mono text-[10px] tabular text-ink-3 text-right">
                      {e.ip ?? '—'}
                    </span>
                  </div>
                </li>
              );
            })}
        </ol>
      </Plate>

      <p className="mt-8 max-w-2xl text-[12.5px] leading-relaxed text-ink-3">
        <span className="sigil text-ink text-[18px] mr-1">¶</span>
        Entradas são imutáveis e replicadas para o bucket de retenção
        (<span className="font-mono text-[11px]">acb-audit / sa-east-1</span>) com
        retenção mínima de 5 anos. Alterações administrativas que afetam
        coleta de dados são adicionalmente notificadas ao DPO.
      </p>
    </div>
  );
}
