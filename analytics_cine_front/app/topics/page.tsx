'use client';

import { useEffect, useState } from 'react';
import { analyticsAPI, type TopicCount, type AnnotatedMessage } from '@/analytics-api';
import { useFilters } from '../FiltersContext';
import { FiltersBar } from '../FiltersBar';
import { TopicsTreemap } from '../TopicsTreemap';

export default function TopicsPage() {
  const { startDate, endDate, cinemaId } = useFilters();
  const [topics, setTopics] = useState<TopicCount[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<string | null>(null);
  const [drillDown, setDrillDown] = useState<AnnotatedMessage[]>([]);
  const [drillLoading, setDrillLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    analyticsAPI
      .getTopTopics({ startDate, endDate, cinemaId }, 50)
      .then((d) => !cancelled && setTopics(d))
      .catch(() => !cancelled && setTopics([]))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [startDate, endDate, cinemaId]);

  useEffect(() => {
    if (!selected) return;
    let cancelled = false;
    setDrillLoading(true);
    analyticsAPI
      .getMessagesByTopic(selected, 100)
      .then((d) => !cancelled && setDrillDown(d))
      .catch(() => !cancelled && setDrillDown([]))
      .finally(() => !cancelled && setDrillLoading(false));
    return () => {
      cancelled = true;
    };
  }, [selected]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <h1 className="text-2xl font-bold">Tópicos</h1>
      <FiltersBar />
      <TopicsTreemap data={topics} loading={loading} onSelect={setSelected} />
      {selected && (
        <div className="glass rounded-2xl p-6 border border-white/20 dark:border-white/10">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">
              Mensagens com tópico <code>{selected}</code>
            </h3>
            <button
              onClick={() => setSelected(null)}
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              Fechar
            </button>
          </div>
          {drillLoading ? (
            <div className="text-gray-400">Carregando...</div>
          ) : drillDown.length === 0 ? (
            <div className="text-gray-400">Nenhuma mensagem encontrada.</div>
          ) : (
            <div className="space-y-2 max-h-[480px] overflow-y-auto">
              {drillDown.map((m) => (
                <div key={m.id} className="p-3 rounded-lg bg-white/20 dark:bg-white/5 border border-white/10 text-sm">
                  <div>{m.text}</div>
                  <div className="text-xs text-gray-500 mt-1 flex gap-3">
                    <span>{new Date(m.timestamp).toLocaleString('pt-BR')}</span>
                    {m.sentiment_label && <span>{m.sentiment_label}</span>}
                    {m.intent && <span>{m.intent}</span>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
