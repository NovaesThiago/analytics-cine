'use client';

import { useEffect, useState } from 'react';
import { analyticsAPI, type TopicCount, type AnnotatedMessage } from '@/analytics-api';
import { useFilters } from '../FiltersContext';
import { FiltersBar } from '../FiltersBar';
import { TopicsTreemap } from '../TopicsTreemap';
import { PageHeader } from '../_ui/PageHeader';
import { Plate } from '../_ui/Plate';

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
      .finally(() => !cancelled && setDrillLoading(false));
    return () => {
      cancelled = true;
    };
  }, [selected]);

  return (
    <div>
      <PageHeader
        index="03 · topics"
        title="Tópicos."
        caption="Tópicos extraídos automaticamente. Dimensão = volume; cor = sentimento médio."
      />
      <div className="mb-6">
        <FiltersBar />
      </div>
      <TopicsTreemap data={topics} loading={loading} onSelect={setSelected} />

      {selected && (
        <div className="mt-6">
          <Plate
            title={`messages · topic = ${selected}`}
            index="T·01"
            meta={`${drillDown.length} samples`}
            action={
              <button
                onClick={() => setSelected(null)}
                className="font-mono text-[10px] tracking-[0.22em] uppercase text-ink-3 hover:text-accent transition-colors"
              >
                close
              </button>
            }
          >
            {drillLoading ? (
              <div className="py-8 text-center font-mono text-[10px] tracking-[0.22em] uppercase text-ink-3">
                — loading —
              </div>
            ) : drillDown.length === 0 ? (
              <div className="py-8 text-center font-mono text-[10px] tracking-[0.22em] uppercase text-ink-3">
                — no messages —
              </div>
            ) : (
              <ul className="max-h-[480px] overflow-y-auto">
                {drillDown.map((m, i) => (
                  <li key={m.id} className="py-2.5 hairline-b">
                    <div className="flex items-baseline justify-between gap-3 mb-1">
                      <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-ink-3">
                        #{String(i + 1).padStart(2, '0')}
                        {m.intent && <span className="text-ink-3"> · {m.intent}</span>}
                        {m.sentiment_label && <span className="text-ink-3"> · {m.sentiment_label}</span>}
                      </span>
                      <span className="font-mono text-[10px] tabular text-ink-3">
                        {new Date(m.timestamp).toLocaleString('pt-BR', { hour12: false })}
                      </span>
                    </div>
                    <p className="text-[13px] leading-relaxed text-ink-2">{m.text}</p>
                  </li>
                ))}
              </ul>
            )}
          </Plate>
        </div>
      )}
    </div>
  );
}
