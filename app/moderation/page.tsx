'use client';

import { useEffect, useMemo, useState } from 'react';
import { analyticsAPI, ModerationItem } from '@/analytics-api';
import { AlertTriangle, Ban, EyeOff, CheckCircle2, ShieldAlert } from 'lucide-react';

type ReasonFilter = 'all' | ModerationItem['reason'];

const REASON_LABELS: Record<ModerationItem['reason'], string> = {
  sentiment_extreme: 'Sentimento extremo',
  spam_pattern: 'Padrão de spam',
  flagged_keyword: 'Palavra-chave',
  rate_anomaly: 'Anomalia de taxa',
  manual_review: 'Revisão manual',
};

export default function ModerationPage() {
  const [items, setItems] = useState<ModerationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<ReasonFilter>('all');
  const [selected, setSelected] = useState<number | null>(null);
  const [pendingAction, setPendingAction] = useState<number | null>(null);

  useEffect(() => {
    setLoading(true);
    analyticsAPI.getModeration().then((r) => {
      setItems(r);
      setLoading(false);
      if (r.length) setSelected(r[0].id);
    });
  }, []);

  const filtered = useMemo(
    () => items.filter((i) => filter === 'all' || i.reason === filter),
    [items, filter],
  );
  const detail = useMemo(() => items.find((i) => i.id === selected) ?? null, [items, selected]);
  const counts = useMemo(() => {
    const acc: Record<string, number> = { all: items.length };
    items.forEach((i) => (acc[i.reason] = (acc[i.reason] ?? 0) + 1));
    return acc;
  }, [items]);

  async function act(id: number, action: 'hide' | 'resolve' | 'ban') {
    setPendingAction(id);
    await analyticsAPI.moderationAction(id, action);
    setItems((prev) =>
      prev.map((i) =>
        i.id === id
          ? { ...i, status: action === 'ban' ? 'banned' : action === 'hide' ? 'hidden' : 'resolved' }
          : i,
      ),
    );
    setPendingAction(null);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-transparent via-transparent to-transparent dark:from-transparent dark:via-transparent dark:to-transparent">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div>
          <h1 className="font-display text-4xl font-extrabold tracking-tight text-ink mb-2">
            Moderação
          </h1>
          <p className="text-muted dark:text-muted">
            Mensagens flagadas pelo pipeline ou submetidas para revisão manual. Ações são auditadas.
          </p>
        </div>

        {/* Reason tabs */}
        <div className="glass rounded-2xl p-3 border border-white/20 dark:border-white/10 flex flex-wrap gap-2">
          {(['all', 'sentiment_extreme', 'spam_pattern', 'flagged_keyword', 'rate_anomaly', 'manual_review'] as ReasonFilter[]).map((r) => {
            const n = counts[r] ?? 0;
            const active = r === filter;
            return (
              <button
                key={r}
                onClick={() => setFilter(r)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  active
                    ? 'bg-gradient-to-r from-lime to-lime-deep text-white shadow-md'
                    : 'text-ink-soft dark:text-ink-soft hover:bg-surface-2 dark:hover:bg-white/5'
                }`}
              >
                {r === 'all' ? 'Todas' : REASON_LABELS[r as ModerationItem['reason']]}
                <span className={`ml-2 text-xs ${active ? 'text-white/80' : 'text-muted'}`}>{n}</span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-6">
          {/* Inbox */}
          <div className="glass rounded-2xl p-6 border border-white/20 dark:border-white/10">
            <h3 className="text-lg font-semibold mb-4 text-ink dark:text-ink">Caixa de entrada</h3>
            {loading && <div className="text-muted">Carregando…</div>}
            {!loading && filtered.length === 0 && (
              <div className="text-muted text-center py-12">Sem itens flagados.</div>
            )}
            <ul className="space-y-2 max-h-[640px] overflow-y-auto">
              {filtered.map((m) => {
                const isSelected = m.id === selected;
                return (
                  <li
                    key={m.id}
                    onClick={() => setSelected(m.id)}
                    className={`p-4 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-gradient-to-r from-lime/10 to-lime-deep/10 border-lime'
                        : 'bg-white/20 dark:bg-white/5 border-white/10 hover:bg-surface-2 dark:hover:bg-white/10'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <span className="inline-flex items-center gap-1.5 text-xs px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-700 dark:text-rose-300">
                        <ShieldAlert className="w-3 h-3" />
                        {REASON_LABELS[m.reason]}
                      </span>
                      <span className="text-xs text-muted dark:text-muted">
                        {m.user_handle} · {relTime(m.ts)}
                      </span>
                    </div>
                    <p className="text-sm text-ink-soft dark:text-ink-soft line-clamp-2">{m.text}</p>
                    <div className="mt-2 flex items-center gap-3 text-xs text-muted">
                      <span>[{m.chat_id}]</span>
                      {m.cinema_name && <span>{m.cinema_name}</span>}
                      {typeof m.sentiment_score === 'number' && (
                        <span className={m.sentiment_score < 0 ? 'text-rose-500' : 'text-emerald-500'}>
                          sent {m.sentiment_score.toFixed(2)}
                        </span>
                      )}
                      {m.status !== 'pending' && (
                        <span className="uppercase font-medium">{m.status}</span>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Detail */}
          <div className="glass rounded-2xl p-6 border border-white/20 dark:border-white/10 h-fit sticky top-20">
            <h3 className="text-lg font-semibold mb-4 text-ink dark:text-ink">Detalhe</h3>
            {!detail ? (
              <p className="text-muted text-sm">Selecione uma mensagem.</p>
            ) : (
              <div className="space-y-4">
                <blockquote className="border-l-4 border-lime pl-4 italic text-ink-soft dark:text-ink-soft">
                  &ldquo;{detail.text}&rdquo;
                </blockquote>
                <dl className="text-sm space-y-1.5">
                  <Row k="Usuário" v={detail.user_handle ?? '—'} />
                  <Row k="Cinema" v={detail.cinema_name ?? '—'} />
                  <Row k="chat_id" v={detail.chat_id} />
                  <Row k="Razão" v={REASON_LABELS[detail.reason]} />
                  <Row
                    k="Sentimento"
                    v={typeof detail.sentiment_score === 'number' ? detail.sentiment_score.toFixed(3) : '—'}
                  />
                  <Row k="Quando" v={new Date(detail.ts).toLocaleString('pt-BR')} />
                  <Row k="Status" v={detail.status} />
                </dl>

                <div className="flex flex-wrap gap-2 pt-2 border-t border-white/10">
                  <button
                    disabled={detail.status !== 'pending' || pendingAction === detail.id}
                    onClick={() => act(detail.id, 'hide')}
                    className="px-3 py-1.5 rounded-lg text-sm font-medium bg-surface-2 dark:bg-white/5 border border-white/20 dark:border-white/10 hover:bg-white/40 disabled:opacity-50 flex items-center gap-1.5"
                  >
                    <EyeOff className="w-4 h-4" /> Ocultar
                  </button>
                  <button
                    disabled={detail.status !== 'pending' || pendingAction === detail.id}
                    onClick={() => act(detail.id, 'resolve')}
                    className="px-3 py-1.5 rounded-lg text-sm font-medium bg-gradient-to-r from-emerald-500 to-emerald-600 text-white hover:shadow-md disabled:opacity-50 flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Resolver
                  </button>
                  <button
                    disabled={detail.status !== 'pending' || pendingAction === detail.id}
                    onClick={() => act(detail.id, 'ban')}
                    className="px-3 py-1.5 rounded-lg text-sm font-medium bg-gradient-to-r from-rose-500 to-rose-600 text-white hover:shadow-md disabled:opacity-50 flex items-center gap-1.5"
                  >
                    <Ban className="w-4 h-4" /> Banir
                  </button>
                </div>

                <p className="text-xs text-muted dark:text-muted">
                  <AlertTriangle className="inline w-3 h-3 mr-1" />
                  Ações são auditadas. Banir interrompe coleta para todos os cinemas em que o usuário participa.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-muted dark:text-muted">{k}</dt>
      <dd className="font-medium text-right">{v}</dd>
    </div>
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
