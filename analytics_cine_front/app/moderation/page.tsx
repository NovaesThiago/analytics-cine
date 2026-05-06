'use client';

import { useEffect, useMemo, useState } from 'react';
import { analyticsAPI, ModerationItem } from '@/analytics-api';
import { PageHeader } from '../_ui/PageHeader';
import { Plate } from '../_ui/Plate';
import { Status, Tag } from '../_ui/Status';

type ReasonFilter = 'all' | ModerationItem['reason'];

const REASON_LABELS: Record<ModerationItem['reason'], string> = {
  sentiment_extreme: 'sentiment · extreme',
  spam_pattern:      'spam · pattern',
  flagged_keyword:   'keyword · flagged',
  rate_anomaly:      'rate · anomaly',
  manual_review:     'manual · review',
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

  const detail = useMemo(
    () => items.find((i) => i.id === selected) ?? null,
    [items, selected],
  );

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
    <div>
      <PageHeader
        index="08 · moderation"
        title="Moderação."
        caption="Mensagens marcadas pelo pipeline ou submetidas para revisão manual. Ações são auditadas."
        actions={<Tag accent>{counts.all ?? 0} pending</Tag>}
      />

      {/* Reason filters */}
      <div className="mb-6 border-y border-rule py-3 flex flex-wrap items-center gap-x-6 gap-y-2">
        {(['all', 'sentiment_extreme', 'spam_pattern', 'flagged_keyword', 'rate_anomaly', 'manual_review'] as ReasonFilter[]).map((r) => {
          const n = counts[r] ?? 0;
          const active = r === filter;
          return (
            <button
              key={r}
              onClick={() => setFilter(r)}
              className={`group flex items-baseline gap-2 font-mono text-[10px] tracking-[0.22em] uppercase transition-colors ${
                active ? 'text-accent' : 'text-ink-2 hover:text-ink'
              }`}
            >
              <span className={`dot ${active ? 'dot-alert' : 'dot-idle'}`} />
              <span>{r === 'all' ? 'all' : REASON_LABELS[r as ModerationItem['reason']]}</span>
              <span className="tabular text-ink-3">{String(n).padStart(2, '0')}</span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-6">
        {/* Inbox */}
        <Plate title="inbox" index="M·01" meta={`${filtered.length} items`}>
          <ul>
            {loading && (
              <li className="py-8 text-center font-mono text-[10px] tracking-[0.22em] uppercase text-ink-3">
                — loading —
              </li>
            )}
            {!loading && filtered.length === 0 && (
              <li className="py-8 text-center font-mono text-[10px] tracking-[0.22em] uppercase text-ink-3">
                — clear · nothing flagged —
              </li>
            )}
            {filtered.map((m, i) => {
              const isSelected = m.id === selected;
              const sev =
                m.reason === 'sentiment_extreme' || m.reason === 'flagged_keyword'
                  ? 'alert'
                  : m.reason === 'spam_pattern' || m.reason === 'rate_anomaly'
                    ? 'warn'
                    : 'idle';
              return (
                <li
                  key={m.id}
                  onClick={() => setSelected(m.id)}
                  className={`hairline-b py-3 cursor-pointer transition-colors ${
                    isSelected ? 'bg-paper-2/60' : 'hover:bg-paper-2/30'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-3 mb-1.5">
                    <div className="flex items-baseline gap-3 min-w-0">
                      <span className="font-mono text-[10px] tabular text-ink-3">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <Status kind={sev as 'alert' | 'warn' | 'idle'} label={REASON_LABELS[m.reason]} />
                    </div>
                    <div className="flex items-baseline gap-3 font-mono text-[10px] text-ink-3 tabular">
                      <span>{m.user_handle}</span>
                      <span>·</span>
                      <span>{relTime(m.ts)}</span>
                    </div>
                  </div>

                  <p className="text-[13px] leading-relaxed text-ink-2 line-clamp-2 ml-6">
                    {m.text}
                  </p>

                  <div className="mt-1.5 ml-6 flex items-baseline gap-3 font-mono text-[10px] text-ink-3 tabular">
                    <span>[{m.chat_id}]</span>
                    <span>{m.cinema_name}</span>
                    {typeof m.sentiment_score === 'number' && (
                      <>
                        <span>·</span>
                        <span className={m.sentiment_score < 0 ? 'text-alert' : 'text-ok'}>
                          sent {m.sentiment_score.toFixed(2)}
                        </span>
                      </>
                    )}
                    {m.status !== 'pending' && (
                      <>
                        <span>·</span>
                        <span className="text-ink uppercase">{m.status}</span>
                      </>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </Plate>

        {/* Detail */}
        <Plate
          title="detail"
          index="M·02"
          meta={detail ? `id #${detail.id}` : '—'}
          action={detail ? <Tag>{detail.status}</Tag> : undefined}
        >
          {!detail ? (
            <div className="py-12 text-center font-mono text-[10px] tracking-[0.22em] uppercase text-ink-3">
              — select an item —
            </div>
          ) : (
            <div>
              <div className="border-l-2 border-accent pl-4">
                <p className="text-[18px] leading-snug sigil text-ink">
                  &ldquo;{detail.text}&rdquo;
                </p>
              </div>

              <dl className="mt-6 grid grid-cols-[120px_1fr] gap-y-1.5 font-mono text-[11px]">
                <DT k="user" v={detail.user_handle ?? '—'} />
                <DT k="cinema" v={`${detail.cinema_name ?? ''}`} />
                <DT k="chat_id" v={detail.chat_id} />
                <DT k="reason" v={REASON_LABELS[detail.reason]} />
                <DT
                  k="sentiment"
                  v={typeof detail.sentiment_score === 'number' ? detail.sentiment_score.toFixed(3) : '—'}
                />
                <DT k="ts" v={new Date(detail.ts).toLocaleString('pt-BR')} />
                <DT k="status" v={detail.status} />
              </dl>

              <div className="mt-6 pt-4 hairline flex flex-wrap gap-2">
                <button
                  className="btn"
                  disabled={detail.status !== 'pending' || pendingAction === detail.id}
                  onClick={() => act(detail.id, 'hide')}
                >
                  {pendingAction === detail.id ? 'working…' : 'hide'}
                </button>
                <button
                  className="btn btn-accent"
                  disabled={detail.status !== 'pending' || pendingAction === detail.id}
                  onClick={() => act(detail.id, 'resolve')}
                >
                  resolve
                </button>
                <button
                  className="btn"
                  style={{ borderColor: 'var(--color-alert)', color: 'var(--color-alert)' }}
                  disabled={detail.status !== 'pending' || pendingAction === detail.id}
                  onClick={() => act(detail.id, 'ban')}
                >
                  ban user
                </button>
              </div>

              <p className="mt-6 font-mono text-[10px] leading-relaxed text-ink-3">
                <span className="text-ink-2">note </span>
                ações são auditadas em <span className="text-accent">§12 — audit</span>. Banir um
                usuário interrompe a coleta para todos os cinemas em que ele participa.
              </p>
            </div>
          )}
        </Plate>
      </div>
    </div>
  );
}

function DT({ k, v }: { k: string; v: string }) {
  return (
    <>
      <dt className="text-ink-3">{k}</dt>
      <dd className="text-ink-2 tabular">{v}</dd>
    </>
  );
}

function relTime(iso: string): string {
  const ms = Date.now() - new Date(iso).getTime();
  const m = Math.floor(ms / 60_000);
  if (m < 1) return 'now';
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  return `${Math.floor(h / 24)}d`;
}
