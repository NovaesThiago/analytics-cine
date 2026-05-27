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
} from '@/analytics-api';
import { ArrowLeft, BarChart3, Clapperboard, MessageSquare, Users } from 'lucide-react';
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
    ]).then(([p, hm, st, tp, mv]) => {
      if (cancelled) return;
      setProfile(p);
      setHeatmap(hm);
      setSentiment(st);
      setTopics(tp);
      setMovies(mv);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [id]);

  const avgSentiment = profile?.avg_sentiment;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50 dark:from-slate-950 dark:via-slate-900 dark:to-purple-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <Link
          href="/cinemas"
          className="inline-flex items-center gap-1 text-sm text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400"
        >
          <ArrowLeft className="w-4 h-4" /> Voltar ao catálogo
        </Link>

        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400 bg-clip-text text-transparent mb-2">
              {profile?.name ?? 'Cinema'}
            </h1>
            <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
              <span className="font-mono">{id}</span>
              {profile && (
                <span
                  className={`text-xs px-2 py-0.5 rounded-full ${
                    profile.active
                      ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                      : 'bg-slate-500/20 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {profile.active ? 'ativo' : 'inativo'}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button className="px-4 py-2 rounded-lg bg-white/50 dark:bg-slate-800/50 border border-gray-300 dark:border-gray-600 text-sm hover:bg-white/70">
              Editar
            </button>
            <button className="px-4 py-2 rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white text-sm font-medium shadow-md">
              Exportar
            </button>
            <button className="px-4 py-2 rounded-lg bg-white/50 dark:bg-slate-800/50 border border-gray-300 dark:border-gray-600 text-sm hover:bg-white/70">
              {profile?.active ? 'Desativar' : 'Ativar'}
            </button>
          </div>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Mensagens"
            value={profile ? profile.message_count.toLocaleString('pt-BR') : '—'}
            icon={MessageSquare}
            gradient="from-blue-500 to-blue-600"
          />
          <StatCard
            title="Usuários únicos"
            value={profile ? profile.unique_users.toLocaleString('pt-BR') : '—'}
            icon={Users}
            gradient="from-purple-500 to-purple-600"
          />
          <StatCard
            title="Sentimento médio"
            value={
              avgSentiment != null
                ? `${avgSentiment >= 0 ? '+' : ''}${avgSentiment.toFixed(2)}`
                : '—'
            }
            icon={BarChart3}
            gradient={
              avgSentiment != null && avgSentiment < 0
                ? 'from-rose-500 to-rose-600'
                : 'from-emerald-500 to-emerald-600'
            }
          />
          <StatCard
            title="Última mensagem"
            value={profile?.last_message_at ? relTime(profile.last_message_at) : '—'}
            icon={Clapperboard}
            gradient="from-pink-500 to-pink-600"
          />
        </div>

        {/* Sentiment + topics */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <SentimentTimeline data={sentiment} loading={loading} />
          </div>

          <div className="glass rounded-2xl p-6 border border-white/20 dark:border-white/10">
            <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
              Tópicos neste cinema
            </h3>
            {topics.length === 0 && (
              <p className="text-gray-400 text-sm">Sem tópicos no período.</p>
            )}
            <ul className="space-y-2">
              {topics.map((t, i) => {
                const max = topics[0]?.count ?? 1;
                const pct = (t.count / max) * 100;
                return (
                  <li key={t.topic} className="text-sm">
                    <div className="flex justify-between mb-1">
                      <span>
                        <span className="text-gray-400 mr-2">{String(i + 1).padStart(2, '0')}</span>
                        {t.topic}
                      </span>
                      <span
                        className={
                          t.avg_sentiment < 0 ? 'text-rose-500' : 'text-emerald-500'
                        }
                      >
                        {t.avg_sentiment >= 0 ? '+' : ''}
                        {t.avg_sentiment.toFixed(2)}
                      </span>
                    </div>
                    <div className="h-1.5 bg-gray-200/50 dark:bg-slate-800/50 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        {/* Heatmap */}
        <HeatmapGrid data={heatmap} loading={loading} />

        {/* Movies */}
        <div className="glass rounded-2xl p-6 border border-white/20 dark:border-white/10">
          <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
            Filmes mais comentados
          </h3>
          {movies.length === 0 ? (
            <p className="text-gray-400 text-sm">Sem buzz neste cinema.</p>
          ) : (
            <table className="w-full text-sm">
              <thead className="text-left text-gray-500 dark:text-gray-400 border-b border-white/10">
                <tr>
                  <th className="py-2">Filme</th>
                  <th className="py-2 text-right">Menções</th>
                  <th className="py-2 text-right">Sentimento</th>
                </tr>
              </thead>
              <tbody>
                {movies.map((m) => (
                  <tr key={m.movie_id} className="border-b border-white/5 last:border-0">
                    <td className="py-2 font-medium">{m.title}</td>
                    <td className="py-2 text-right">{m.mention_count}</td>
                    <td className="py-2 text-right">
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full ${
                          m.avg_sentiment > 0.2
                            ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                            : m.avg_sentiment < -0.2
                              ? 'bg-rose-500/20 text-rose-700 dark:text-rose-300'
                              : 'bg-slate-500/20 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {m.avg_sentiment >= 0 ? '+' : ''}
                        {m.avg_sentiment.toFixed(2)}
                      </span>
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

function StatCard({
  title,
  value,
  icon: Icon,
  gradient,
}: {
  title: string;
  value: string;
  icon: React.ComponentType<{ className?: string }>;
  gradient: string;
}) {
  return (
    <div className="glass rounded-2xl p-6 border border-white/20 dark:border-white/10 hover:shadow-lg transition-all group">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-gray-600 dark:text-gray-400 text-sm font-medium mb-2">{title}</p>
          <p className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
            {value}
          </p>
        </div>
        <div className={`p-3 rounded-xl bg-gradient-to-br ${gradient} shadow-lg group-hover:shadow-xl transition-all`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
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
