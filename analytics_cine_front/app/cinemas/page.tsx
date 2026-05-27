'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { analyticsAPI, CinemaRow } from '@/analytics-api';
import { Search, ArrowUpDown, ChevronRight } from 'lucide-react';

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
          r.cinema_id.includes(norm)),
    );
    out = out.slice().sort((a, b) => {
      switch (sort) {
        case 'msgs': return b.message_count - a.message_count;
        case 'users': return b.unique_users - a.unique_users;
        case 'sent': return (b.avg_sentiment ?? 0) - (a.avg_sentiment ?? 0);
        case 'last': return new Date(b.last_message_at ?? 0).getTime() - new Date(a.last_message_at ?? 0).getTime();
      }
    });
    return out;
  }, [rows, q, sort, showInactive]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50 dark:from-slate-950 dark:via-slate-900 dark:to-purple-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400 bg-clip-text text-transparent mb-2">
            Cinemas
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Catálogo de cinemas registrados — clique numa linha para ver o perfil completo.
          </p>
        </div>

        {/* Filters */}
        <div className="glass rounded-2xl p-4 border border-white/20 dark:border-white/10 flex flex-wrap items-end gap-4">
          <label className="flex-1 min-w-[220px] flex flex-col text-sm">
            <span className="text-gray-500 dark:text-gray-400 mb-1">Buscar</span>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="search"
                placeholder="Nome ou chat_id"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-lg bg-white/50 dark:bg-slate-800/50 border border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </label>

          <label className="flex flex-col text-sm">
            <span className="text-gray-500 dark:text-gray-400 mb-1">Ordenar</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as Sort)}
              className="px-4 py-2 rounded-lg bg-white/50 dark:bg-slate-800/50 border border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="msgs">Mensagens ↓</option>
              <option value="users">Usuários únicos ↓</option>
              <option value="sent">Sentimento ↓</option>
              <option value="last">Última mensagem ↓</option>
            </select>
          </label>

          <label className="flex items-center gap-2 pb-2">
            <input
              type="checkbox"
              checked={showInactive}
              onChange={(e) => setShowInactive(e.target.checked)}
              className="w-4 h-4 rounded accent-blue-500"
            />
            <span className="text-sm text-gray-700 dark:text-gray-300">Mostrar inativos</span>
          </label>
        </div>

        {/* Table */}
        <div className="glass rounded-2xl p-6 border border-white/20 dark:border-white/10 overflow-x-auto">
          {loading && <div className="text-gray-400 text-sm">Carregando…</div>}
          {!loading && filtered.length === 0 && (
            <div className="text-gray-400 text-center py-12">Nenhum cinema encontrado.</div>
          )}
          {!loading && filtered.length > 0 && (
            <table className="w-full text-sm">
              <thead className="text-left text-gray-500 dark:text-gray-400 border-b border-white/10">
                <tr>
                  <th className="py-2">Cinema</th>
                  <th className="py-2 text-right">Mensagens</th>
                  <th className="py-2 text-right">Usuários</th>
                  <th className="py-2 text-right">Sentimento</th>
                  <th className="py-2 text-right">Última</th>
                  <th className="py-2">Status</th>
                  <th className="py-2"></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr
                    key={r.cinema_id}
                    className="border-b border-white/5 last:border-0 hover:bg-white/10 transition-colors"
                  >
                    <td className="py-3">
                      <Link href={`/cinemas/${encodeURIComponent(r.cinema_id)}`} className="block">
                        <div className="font-semibold text-gray-900 dark:text-white">{r.name}</div>
                        <div className="text-xs text-gray-500 font-mono">{r.cinema_id}</div>
                      </Link>
                    </td>
                    <td className="py-3 text-right">{r.message_count.toLocaleString('pt-BR')}</td>
                    <td className="py-3 text-right">{r.unique_users.toLocaleString('pt-BR')}</td>
                    <td className="py-3 text-right">
                      <SentimentChip value={r.avg_sentiment} />
                    </td>
                    <td className="py-3 text-right text-gray-500">{r.last_message_at ? relTime(r.last_message_at) : '—'}</td>
                    <td className="py-3">
                      {r.active ? (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-700 dark:text-emerald-300">
                          ativo
                        </span>
                      ) : (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-slate-500/20 text-slate-700 dark:text-slate-300">
                          inativo
                        </span>
                      )}
                    </td>
                    <td className="py-3 text-right">
                      <Link
                        href={`/cinemas/${encodeURIComponent(r.cinema_id)}`}
                        className="text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center"
                      >
                        ver <ChevronRight className="w-4 h-4" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

function SentimentChip({ value }: { value: number | null | undefined }) {
  if (value == null) {
    return (
      <span className="text-xs px-2 py-0.5 rounded-full bg-slate-500/20 text-slate-700 dark:text-slate-300">
        N/A
      </span>
    );
  }
  const cls =
    value > 0.2
      ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
      : value < -0.2
        ? 'bg-rose-500/20 text-rose-700 dark:text-rose-300'
        : 'bg-slate-500/20 text-slate-700 dark:text-slate-300';
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full ${cls}`}>
      {value >= 0 ? '+' : ''}
      {value.toFixed(2)}
    </span>
  );
}

function relTime(iso: string): string {
  const ms = Date.now() - new Date(iso).getTime();
  const m = Math.floor(ms / 60_000);
  if (m < 1) return 'agora';
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  return `${Math.floor(h / 24)}d`;
}
