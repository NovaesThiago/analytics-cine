'use client';

import { useEffect, useMemo, useState } from 'react';
import { analyticsAPI, AuditEntry } from '@/analytics-api';
import { Search, Download, History } from 'lucide-react';

const ACTION_TONE: Record<string, string> = {
  'config.update':   'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300',
  'moderation.hide': 'bg-amber-500/20  text-amber-700  dark:text-amber-300',
  'user.ban':        'bg-rose-500/20   text-rose-700   dark:text-rose-300',
  'cinema.toggle':   'bg-lime/20   text-lime-deep   dark:text-lime',
  'predictions.run': 'bg-lime/20 text-lime-deep dark:text-lime',
  'topic.merge':     'bg-lime/20   text-lime-deep   dark:text-lime',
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
    <div className="min-h-screen bg-gradient-to-br from-transparent via-transparent to-transparent dark:from-transparent dark:via-transparent dark:to-transparent">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div>
          <h1 className="font-display text-4xl font-extrabold tracking-tight text-ink mb-2">
            Audit log
          </h1>
          <p className="text-muted dark:text-muted">
            Trilha imutável de ações administrativas. Use para rastrear quem mudou o quê e quando.
          </p>
        </div>

        {/* Filters */}
        <div className="glass rounded-2xl p-4 border border-white/20 dark:border-white/10 flex flex-wrap items-end gap-4">
          <label className="flex-1 min-w-[220px] flex flex-col text-sm">
            <span className="text-muted dark:text-muted mb-1">Buscar</span>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
              <input
                type="search"
                placeholder="Ação, escopo ou ator"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-lg bg-surface-2 dark:bg-surface-2 border border-line dark:border-line focus:outline-none focus:ring-2 focus:ring-lime"
              />
            </div>
          </label>

          <label className="flex flex-col text-sm">
            <span className="text-muted dark:text-muted mb-1">Ator</span>
            <select
              value={actorFilter}
              onChange={(e) => setActorFilter(e.target.value)}
              className="px-4 py-2 rounded-lg bg-surface-2 dark:bg-surface-2 border border-line dark:border-line focus:outline-none focus:ring-2 focus:ring-lime"
            >
              <option value="all">Todos</option>
              {actors.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </label>

          <button className="px-4 py-2 rounded-lg bg-surface-2 dark:bg-surface-2 border border-line dark:border-line text-sm hover:bg-surface-2 inline-flex items-center gap-2">
            <Download className="w-4 h-4" /> Exportar CSV
          </button>
        </div>

        {/* Ledger */}
        <div className="glass rounded-2xl p-6 border border-white/20 dark:border-white/10">
          {loading && <div className="text-muted text-sm">Carregando…</div>}
          {!loading && filtered.length === 0 && (
            <div className="text-muted text-center py-12">Sem entradas.</div>
          )}
          <ol className="divide-y divide-white/10">
            {filtered.map((e, i) => (
              <li key={e.id} className="py-3">
                <div className="flex items-start gap-3">
                  <span className="text-xs font-mono text-muted w-16 shrink-0 mt-0.5">
                    #{String(rows.findIndex((r) => r.id === e.id) + 1).padStart(4, '0')}
                  </span>
                  <span className="text-xs text-muted dark:text-muted font-mono w-36 shrink-0 mt-0.5">
                    {new Date(e.ts).toLocaleString('pt-BR', { hour12: false })}
                  </span>
                  <span className="text-sm font-medium w-44 shrink-0 truncate">{e.actor}</span>
                  <div className="flex-1 text-sm">
                    <span
                      className={`inline-block text-xs px-2 py-0.5 rounded-full mr-2 ${
                        ACTION_TONE[e.action] ?? 'bg-surface-2 text-ink-soft dark:text-ink-soft'
                      }`}
                    >
                      {e.action}
                    </span>
                    <span className="text-ink-soft dark:text-ink-soft">{e.scope}</span>
                    {(e.before || e.after) && (
                      <span className="text-muted dark:text-muted ml-2 text-xs">
                        [{e.before ?? '—'} →{' '}
                        <span className="text-ink-soft dark:text-ink-soft font-medium">
                          {e.after ?? '—'}
                        </span>
                        ]
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-muted font-mono">{e.ip ?? '—'}</span>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <p className="text-sm text-muted dark:text-muted max-w-2xl">
          <History className="inline w-4 h-4 mr-1" />
          Entradas são imutáveis e replicadas para o bucket de retenção
          (<code className="text-xs">acb-audit / sa-east-1</code>) por 5 anos.
        </p>
      </div>
    </div>
  );
}
