'use client';

import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  analyticsAPI,
  CinemaRow,
  HeatmapCell,
  SentimentTrendPoint,
  TopicCount,
  MovieBuzz,
  AnnotatedMessage,
} from '@/analytics-api';
import { PageHeader } from '../../_ui/PageHeader';
import { Plate } from '../../_ui/Plate';
import { StatPlate } from '../../_ui/StatPlate';
import { Status, Tag } from '../../_ui/Status';
import { Sparkline } from '../../_ui/Sparkline';
import { HeatmapGrid } from '../../HeatmapGrid';
import { SentimentTimeline } from '../../SentimentTimeline';

export default function CinemaProfile({ params }: { params: Promise<{ id: string }> }) {
  const { id: rawId } = use(params);
  const id = decodeURIComponent(rawId);

  const [profile, setProfile] = useState<CinemaRow | null>(null);
  const [heatmap, setHeatmap] = useState<HeatmapCell[]>([]);
  const [sentiment, setSentiment] = useState<SentimentTrendPoint[]>([]);
  const [topics, setTopics] = useState<TopicCount[]>([]);
  const [movies, setMovies] = useState<MovieBuzz[]>([]);
  const [recent, setRecent] = useState<AnnotatedMessage[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    Promise.all([
      analyticsAPI.getCinemaProfile(id),
      analyticsAPI.getHeatmap(id),
      analyticsAPI.getSentimentTrend({ cinemaId: id }),
      analyticsAPI.getTopTopics({ cinemaId: id }, 10),
      analyticsAPI.getMovieBuzz({ cinemaId: id }, 8),
      analyticsAPI.semanticSearch('', id, 8).catch(() => [] as AnnotatedMessage[]),
    ]).then(([p, hm, st, tp, mv, msg]) => {
      if (cancelled) return;
      setProfile(p);
      setHeatmap(hm);
      setSentiment(st);
      setTopics(tp);
      setMovies(mv);
      setRecent(msg);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [id]);

  return (
    <div>
      <div className="mb-2">
        <Link
          href="/cinemas"
          className="font-mono text-[10px] tracking-[0.22em] uppercase text-ink-3 hover:text-accent transition-colors"
        >
          ← back to catalogue
        </Link>
      </div>

      <PageHeader
        index={`10·${id.slice(-4)} · profile`}
        title={profile?.name ?? 'Cinema'}
        caption={
          <>
            <span className="font-mono text-[11px] text-ink-3">[{id}]</span>
            {profile?.city && <> · {profile.city}</>}
            {profile && (
              <>
                {' '}
                ·{' '}
                {profile.active ? (
                  <Status kind="ok" label="active" />
                ) : (
                  <Status kind="idle" label="inactive" />
                )}
              </>
            )}
          </>
        }
        actions={
          <div className="flex gap-2">
            <button className="btn">edit</button>
            <button className="btn btn-accent">export</button>
            {profile?.active ? (
              <button className="btn">deactivate</button>
            ) : (
              <button className="btn">activate</button>
            )}
          </div>
        }
      />

      {/* Stat plates */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 border-l border-t border-rule mb-10">
        <Cell i={0}>
          <StatPlate
            label="messages"
            index="P·01"
            value={profile ? profile.message_count.toLocaleString('pt-BR') : '—'}
            unit="msg"
            sparkline={<Sparkline data={[60, 64, 70, 68, 72, 78, 81, 84]} height={28} />}
          />
        </Cell>
        <Cell i={1}>
          <StatPlate
            label="unique users"
            index="P·02"
            value={profile ? profile.unique_users.toLocaleString('pt-BR') : '—'}
            unit="users"
            delta={{ value: '+3.1% / 30d', direction: 'up' }}
          />
        </Cell>
        <Cell i={2}>
          <StatPlate
            label="sentiment · avg"
            index="P·03"
            value={profile ? (profile.avg_sentiment >= 0 ? '+' : '') + profile.avg_sentiment.toFixed(2) : '—'}
            unit="idx"
            delta={{
              value: '−0.04 / 7d',
              direction: 'down',
            }}
            sparkline={<Sparkline data={[0.4, 0.42, 0.41, 0.39, 0.36, 0.34, 0.32, 0.31].map((n) => n * 100)} height={28} color="var(--color-accent)" />}
          />
        </Cell>
        <Cell i={3}>
          <StatPlate
            label="last msg"
            index="P·04"
            value={profile ? relTime(profile.last_message_at) : '—'}
            unit="ago"
            meta={profile ? new Date(profile.last_message_at).toLocaleString('pt-BR') : '—'}
          />
        </Cell>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-6 mb-6">
        <Plate title="sentiment · 30d" index="P·05">
          <SentimentTimeline data={sentiment} loading={loading} embedded height={280} />
        </Plate>
        <Plate title="top topics · here" index="P·06" meta={`${topics.length}`}>
          <ul>
            {topics.length === 0 && (
              <li className="py-6 text-center font-mono text-[10px] tracking-[0.22em] uppercase text-ink-3">
                — no topics —
              </li>
            )}
            {topics.map((t, i) => {
              const max = topics[0]?.count ?? 1;
              const pct = (t.count / max) * 100;
              return (
                <li key={t.topic} className="py-2 hairline-b">
                  <div className="grid grid-cols-[18px_1fr_60px] gap-3 items-baseline">
                    <span className="font-mono text-[10px] tabular text-ink-3">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-baseline justify-between gap-2 mb-1">
                        <span className="text-[12.5px] tracking-tight truncate">{t.topic}</span>
                        <span className="font-mono text-[10px] tabular text-ink-3">
                          {t.count}
                        </span>
                      </div>
                      <div className="relative h-[2px] bg-rule">
                        <div
                          className="absolute inset-y-0 left-0 bg-ink"
                          style={{ width: `${pct}%`, backgroundColor: i === 0 ? 'var(--color-accent)' : 'var(--color-ink)' }}
                        />
                      </div>
                    </div>
                    <span
                      className={`font-mono text-[10px] tabular text-right ${
                        t.avg_sentiment < 0 ? 'text-alert' : 'text-ok'
                      }`}
                    >
                      {t.avg_sentiment >= 0 ? '+' : ''}
                      {t.avg_sentiment.toFixed(2)}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        </Plate>
      </div>

      <div className="mb-6">
        <Plate title="diurnal pattern · here" index="P·07" meta="7×24">
          <HeatmapGrid data={heatmap} loading={loading} embedded />
        </Plate>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1fr] gap-6">
        <Plate title="movies · buzz here" index="P·08" meta={`${movies.length}`}>
          <ul>
            {movies.length === 0 && (
              <li className="py-6 text-center font-mono text-[10px] tracking-[0.22em] uppercase text-ink-3">
                — no buzz —
              </li>
            )}
            {movies.map((m, i) => (
              <li key={m.movie_id} className="grid grid-cols-[18px_1fr_60px_60px] gap-3 py-2 items-baseline hairline-b">
                <span className="font-mono text-[10px] tabular text-ink-3">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="text-[12.5px] tracking-tight truncate">{m.title}</span>
                <span className="font-mono text-[10px] tabular text-ink-2 text-right">
                  {m.mention_count}
                </span>
                <span
                  className={`font-mono text-[10px] tabular text-right ${
                    m.avg_sentiment < 0 ? 'text-alert' : 'text-ok'
                  }`}
                >
                  {m.avg_sentiment >= 0 ? '+' : ''}
                  {m.avg_sentiment.toFixed(2)}
                </span>
              </li>
            ))}
          </ul>
        </Plate>

        <Plate title="recent · sample" index="P·09" meta={`${recent.length}`}>
          <ul>
            {recent.length === 0 && (
              <li className="py-6 text-center font-mono text-[10px] tracking-[0.22em] uppercase text-ink-3">
                — no recent messages —
              </li>
            )}
            {recent.slice(0, 6).map((m, i) => (
              <li key={m.id} className="py-2.5 hairline-b">
                <div className="flex items-baseline justify-between gap-3 mb-1">
                  <span className="font-mono text-[9.5px] tracking-[0.22em] uppercase text-ink-3">
                    #{String(i + 1).padStart(2, '0')} · {m.intent ?? 'intent.?'}
                  </span>
                  <span className="font-mono text-[10px] tabular text-ink-3">
                    {new Date(m.timestamp).toLocaleString('pt-BR')}
                  </span>
                </div>
                <p className="text-[13px] leading-snug text-ink-2 line-clamp-2">{m.text}</p>
              </li>
            ))}
          </ul>
        </Plate>
      </div>
    </div>
  );
}

function Cell({ i, children }: { i: number; children: React.ReactNode }) {
  return (
    <div className="border-r border-b border-rule reveal" style={{ animationDelay: `${i * 50}ms` }}>
      {children}
    </div>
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
