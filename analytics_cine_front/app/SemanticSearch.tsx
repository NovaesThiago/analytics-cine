'use client';

import { useState } from 'react';
import { analyticsAPI, type AnnotatedMessage } from '@/analytics-api';

export function SemanticSearch() {
  const [q, setQ] = useState('');
  const [results, setResults] = useState<AnnotatedMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!q.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const data = await analyticsAPI.semanticSearch(q.trim());
      setResults(data);
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      if (status === 503) {
        setError('Busca semântica indisponível: configure VOYAGE_API_KEY no backend.');
      } else {
        setError('Falha na busca. Tente novamente.');
      }
      setResults([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="glass rounded-2xl p-6 border border-white/20 dark:border-white/10">
      <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
        Busca Semântica
      </h3>
      <form onSubmit={onSubmit} className="flex gap-2 mb-4">
        <input
          type="text"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="ex: reclamação de som na sala 3"
          className="flex-1 px-3 py-2 rounded-lg bg-white/30 dark:bg-white/5 border border-white/30 dark:border-white/10"
        />
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 rounded-lg bg-gradient-to-r from-blue-500 to-purple-500 text-white font-medium disabled:opacity-50"
        >
          {loading ? 'Buscando...' : 'Buscar'}
        </button>
      </form>

      {error && <div className="text-rose-500 text-sm mb-4">{error}</div>}

      <div className="space-y-2 max-h-[480px] overflow-y-auto">
        {results.map((r) => (
          <div key={r.id} className="p-3 rounded-lg bg-white/20 dark:bg-white/5 border border-white/10">
            <div className="text-sm">{r.text}</div>
            <div className="text-xs text-gray-500 mt-1 flex flex-wrap gap-3">
              <span>{new Date(r.timestamp).toLocaleString('pt-BR')}</span>
              {r.similarity !== undefined && <span>sim {r.similarity.toFixed(3)}</span>}
              {r.sentiment_label && <span>{r.sentiment_label}</span>}
              {r.intent && <span>{r.intent}</span>}
            </div>
          </div>
        ))}
        {!loading && !error && results.length === 0 && (
          <p className="text-gray-400 text-sm">Digite uma frase e busque.</p>
        )}
      </div>
    </div>
  );
}
