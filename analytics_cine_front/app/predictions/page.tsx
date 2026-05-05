'use client';

import { useEffect, useState } from 'react';
import { analyticsAPI, type Prediction } from '@/analytics-api';

export default function PredictionsPage() {
  const [data, setData] = useState<Prediction[]>([]);
  const [loading, setLoading] = useState(true);
  const [kind, setKind] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    analyticsAPI
      .getPredictions(kind || undefined)
      .then((d) => !cancelled && setData(d))
      .catch(() => !cancelled && setData([]))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [kind]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <h1 className="text-2xl font-bold">Predições</h1>
      <div className="glass rounded-2xl p-4 border border-white/20 dark:border-white/10">
        <label className="flex flex-col text-sm">
          <span className="text-gray-500 dark:text-gray-400 mb-1">Filtrar por tipo</span>
          <select
            value={kind}
            onChange={(e) => setKind(e.target.value)}
            className="px-3 py-2 rounded-lg bg-white/30 dark:bg-white/5 border border-white/30 dark:border-white/10"
          >
            <option value="">Todos</option>
            <option value="volume_forecast">Volume previsto</option>
            <option value="sentiment_forecast">Sentimento previsto</option>
            <option value="movie_buzz">Buzz de filme</option>
            <option value="emerging_topic">Tópico emergente</option>
          </select>
        </label>
      </div>

      <div className="glass rounded-2xl p-6 border border-white/20 dark:border-white/10">
        {loading ? (
          <div className="text-gray-400">Carregando...</div>
        ) : data.length === 0 ? (
          <div className="text-gray-400 text-center py-8">
            Nenhuma predição disponível ainda. Os jobs da Fase 6 (forecast) populam essa tabela.
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="text-left text-gray-500 dark:text-gray-400 border-b border-white/10">
              <tr>
                <th className="py-2">Tipo</th>
                <th className="py-2">Escopo</th>
                <th className="py-2">Data alvo</th>
                <th className="py-2">Modelo</th>
                <th className="py-2">Payload</th>
              </tr>
            </thead>
            <tbody>
              {data.map((p) => (
                <tr key={p.id} className="border-b border-white/5 last:border-0">
                  <td className="py-2 font-medium">{p.kind}</td>
                  <td className="py-2">{p.scope}</td>
                  <td className="py-2">{new Date(p.target_date).toLocaleDateString('pt-BR')}</td>
                  <td className="py-2 text-xs">{p.model_version}</td>
                  <td className="py-2 text-xs">
                    <code className="bg-white/10 px-1 py-0.5 rounded">{p.payload}</code>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
