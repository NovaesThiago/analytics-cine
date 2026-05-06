'use client';

import { useState } from 'react';
import { analyticsAPI, type AnnotatedMessage } from '@/analytics-api';

export function SemanticSearch() {
  const [q, setQ] = useState('');
  const [results, setResults] = useState<AnnotatedMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!q.trim()) return;
    setLoading(true);
    setError(null);
    setSubmitted(true);
    try {
      const data = await analyticsAPI.semanticSearch(q.trim());
      setResults(data);
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      if (status === 503) {
        setError('busca semântica indisponível — configure VOYAGE_API_KEY no backend.');
      } else {
        setError('falha na busca. Tente novamente.');
      }
      setResults([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="border border-rule bg-paper">
      <header className="flex items-baseline justify-between px-5 py-3 hairline-b">
        <h3 className="font-mono text-[11px] tracking-[0.22em] uppercase text-ink">
          semantic search · embeddings
        </h3>
        <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-ink-3">
          voyage · 1024-d
        </span>
      </header>

      <div className="p-5">
        <form onSubmit={onSubmit} className="flex items-end gap-3">
          <label className="flex-1 flex flex-col">
            <span className="font-mono text-[9.5px] tracking-[0.22em] uppercase text-ink-3 mb-1">
              query
            </span>
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="ex: reclamação de som na sala 3"
            />
          </label>
          <button type="submit" disabled={loading} className="btn btn-accent">
            {loading ? 'searching…' : 'search'}
          </button>
        </form>

        {error && (
          <div className="mt-4 border border-alert/40 px-4 py-2 font-mono text-[11px] text-alert">
            {error}
          </div>
        )}

        <div className="mt-6">
          {submitted && !loading && !error && results.length === 0 && (
            <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-ink-3 text-center py-8">
              — no matches —
            </p>
          )}
          {!submitted && (
            <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-ink-3 text-center py-8">
              — type a phrase and search —
            </p>
          )}

          <ul>
            {results.map((r, i) => (
              <li
                key={r.id}
                className="hairline-b py-3 reveal"
                style={{ animationDelay: `${i * 30}ms` }}
              >
                <div className="flex items-baseline justify-between gap-3 mb-1.5">
                  <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-ink-3">
                    #{String(i + 1).padStart(2, '0')}
                    {r.intent && <span className="text-ink-3"> · intent {r.intent}</span>}
                  </span>
                  <span className="font-mono text-[10px] tabular text-ink-3">
                    {new Date(r.timestamp).toLocaleString('pt-BR', { hour12: false })}
                  </span>
                </div>
                <p className="text-[13.5px] leading-relaxed text-ink-2">{r.text}</p>
                <div className="mt-1.5 font-mono text-[10px] tabular text-ink-3 flex flex-wrap gap-3">
                  {r.similarity !== undefined && (
                    <span>
                      sim · <span className="text-accent">{r.similarity.toFixed(3)}</span>
                    </span>
                  )}
                  {r.sentiment_label && (
                    <span>
                      sent · <span className="text-ink-2">{r.sentiment_label}</span>
                    </span>
                  )}
                  <span>chat · {r.chat_id}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
