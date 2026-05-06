'use client';

import { useEffect, useMemo, useState } from 'react';
import { analyticsAPI, UserRow } from '@/analytics-api';
import { Search, Ban, Check, UserX } from 'lucide-react';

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
    const c: Record<string, number> = { all: rows.length, active: 0, banned: 0, opted_out: 0 };
    rows.forEach((r) => c[r.status]++);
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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50 dark:from-slate-950 dark:via-slate-900 dark:to-purple-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400 bg-clip-text text-transparent mb-2">
            Usuários
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Contribuidores únicos por cinema. Banir interrompe coleta; opt-out preserva o histórico mas para nova ingestão.
          </p>
        </div>

        {/* Filters */}
        <div className="glass rounded-2xl p-4 border border-white/20 dark:border-white/10 flex flex-wrap items-center gap-3">
          {(['all', 'active', 'banned', 'opted_out'] as const).map((s) => {
            const active = statusFilter === s;
            const label = s === 'all' ? 'Todos' : s === 'opted_out' ? 'Opt-out' : s === 'active' ? 'Ativos' : 'Banidos';
            return (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  active
                    ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-md'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-white/30 dark:hover:bg-white/5'
                }`}
              >
                {label}
                <span className={`ml-2 text-xs ${active ? 'text-white/80' : 'text-gray-400'}`}>{counts[s] ?? 0}</span>
              </button>
            );
          })}
          <div className="ml-auto relative min-w-[260px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="search"
              placeholder="Buscar por @handle ou id"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-lg bg-white/50 dark:bg-slate-800/50 border border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Table */}
        <div className="glass rounded-2xl p-6 border border-white/20 dark:border-white/10 overflow-x-auto">
          {loading && <div className="text-gray-400 text-sm">Carregando…</div>}
          {!loading && filtered.length === 0 && (
            <div className="text-gray-400 text-center py-12">Nenhum usuário encontrado.</div>
          )}
          {!loading && filtered.length > 0 && (
            <table className="w-full text-sm">
              <thead className="text-left text-gray-500 dark:text-gray-400 border-b border-white/10">
                <tr>
                  <th className="py-2">Usuário</th>
                  <th className="py-2">Cinema</th>
                  <th className="py-2 text-right">Mensagens</th>
                  <th className="py-2 text-right">Sentimento</th>
                  <th className="py-2 text-right">Primeiro</th>
                  <th className="py-2 text-right">Último</th>
                  <th className="py-2">Status</th>
                  <th className="py-2 text-right">Ações</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((u) => (
                  <tr key={u.user_id} className="border-b border-white/5 last:border-0 hover:bg-white/10">
                    <td className="py-3">
                      <div className="font-semibold">{u.handle}</div>
                      <div className="text-xs text-gray-500 font-mono">id {u.user_id}</div>
                    </td>
                    <td className="py-3 font-mono text-xs">{u.cinema_id}</td>
                    <td className="py-3 text-right">{u.message_count.toLocaleString('pt-BR')}</td>
                    <td className="py-3 text-right">
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full ${
                          u.avg_sentiment > 0.2
                            ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                            : u.avg_sentiment < -0.2
                              ? 'bg-rose-500/20 text-rose-700 dark:text-rose-300'
                              : 'bg-slate-500/20 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {u.avg_sentiment >= 0 ? '+' : ''}
                        {u.avg_sentiment.toFixed(2)}
                      </span>
                    </td>
                    <td className="py-3 text-right text-xs text-gray-500">
                      {new Date(u.first_seen).toLocaleDateString('pt-BR')}
                    </td>
                    <td className="py-3 text-right text-xs text-gray-500">
                      {new Date(u.last_seen).toLocaleDateString('pt-BR')}
                    </td>
                    <td className="py-3">
                      <StatusChip status={u.status} />
                    </td>
                    <td className="py-3 text-right">
                      <div className="flex justify-end gap-1.5">
                        {u.status === 'active' && (
                          <button
                            disabled={pendingId === u.user_id}
                            onClick={() => act(u.user_id, 'ban')}
                            className="px-2 py-1 rounded-md text-xs font-medium bg-rose-500/20 text-rose-700 dark:text-rose-300 hover:bg-rose-500/30 disabled:opacity-50 inline-flex items-center gap-1"
                          >
                            <Ban className="w-3 h-3" /> Banir
                          </button>
                        )}
                        {u.status === 'banned' && (
                          <button
                            disabled={pendingId === u.user_id}
                            onClick={() => act(u.user_id, 'unban')}
                            className="px-2 py-1 rounded-md text-xs font-medium bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/30 disabled:opacity-50 inline-flex items-center gap-1"
                          >
                            <Check className="w-3 h-3" /> Desbanir
                          </button>
                        )}
                        {u.status !== 'opted_out' && u.status !== 'banned' && (
                          <button
                            disabled={pendingId === u.user_id}
                            onClick={() => act(u.user_id, 'opt_out')}
                            className="px-2 py-1 rounded-md text-xs font-medium bg-amber-500/20 text-amber-700 dark:text-amber-300 hover:bg-amber-500/30 disabled:opacity-50 inline-flex items-center gap-1"
                          >
                            <UserX className="w-3 h-3" /> Opt-out
                          </button>
                        )}
                      </div>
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

function StatusChip({ status }: { status: UserRow['status'] }) {
  const map = {
    active: { cls: 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300', label: 'ativo' },
    banned: { cls: 'bg-rose-500/20 text-rose-700 dark:text-rose-300', label: 'banido' },
    opted_out: { cls: 'bg-amber-500/20 text-amber-700 dark:text-amber-300', label: 'opt-out' },
  } as const;
  const it = map[status];
  return <span className={`text-xs px-2 py-0.5 rounded-full ${it.cls}`}>{it.label}</span>;
}
