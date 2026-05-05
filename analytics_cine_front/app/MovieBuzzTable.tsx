'use client';

import type { MovieBuzz } from '@/analytics-api';

interface Props {
  data: MovieBuzz[];
  loading: boolean;
}

function sentimentBadge(score: number) {
  if (score > 0.2) return 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300';
  if (score < -0.2) return 'bg-rose-500/20 text-rose-700 dark:text-rose-300';
  return 'bg-slate-500/20 text-slate-700 dark:text-slate-300';
}

export function MovieBuzzTable({ data, loading }: Props) {
  return (
    <div className="glass rounded-2xl p-6 border border-white/20 dark:border-white/10 overflow-x-auto">
      <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
        Buzz por Filme
      </h3>
      {loading ? (
        <div className="h-64 flex items-center justify-center">
          <div className="animate-pulse text-gray-400">Carregando...</div>
        </div>
      ) : data.length === 0 ? (
        <div className="h-64 flex items-center justify-center text-center">
          <p className="text-gray-400">
            Sem dados — preencha a tabela <code>movies</code> e <code>message_movie_mentions</code>.
          </p>
        </div>
      ) : (
        <table className="w-full text-sm">
          <thead className="text-left text-gray-500 dark:text-gray-400 border-b border-white/10">
            <tr>
              <th className="py-2">Filme</th>
              <th className="py-2 text-right">Menções</th>
              <th className="py-2 text-right">Cinemas</th>
              <th className="py-2 text-right">Sentimento</th>
            </tr>
          </thead>
          <tbody>
            {data.map((m) => (
              <tr key={m.movie_id} className="border-b border-white/5 last:border-0">
                <td className="py-2 font-medium">{m.title}</td>
                <td className="py-2 text-right">{m.mention_count}</td>
                <td className="py-2 text-right">{m.unique_cinemas}</td>
                <td className="py-2 text-right">
                  <span className={`px-2 py-0.5 rounded-full text-xs ${sentimentBadge(m.avg_sentiment)}`}>
                    {m.avg_sentiment.toFixed(2)}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
