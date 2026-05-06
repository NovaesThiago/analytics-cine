'use client';

import { useEffect, useState } from 'react';
import {
  analyticsAPI,
  type SentimentTrendPoint,
  type SentimentDistribution,
} from '@/analytics-api';
import { useFilters } from '../FiltersContext';
import { FiltersBar } from '../FiltersBar';
import { SentimentTimeline } from '../SentimentTimeline';
import { SentimentDonut } from '../SentimentDonut';
import { PageHeader } from '../_ui/PageHeader';

export default function SentimentPage() {
  const { startDate, endDate, cinemaId } = useFilters();
  const [trend, setTrend] = useState<SentimentTrendPoint[]>([]);
  const [dist, setDist] = useState<SentimentDistribution[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    Promise.all([
      analyticsAPI.getSentimentTrend({ startDate, endDate, cinemaId }),
      analyticsAPI.getSentimentDistribution({ startDate, endDate, cinemaId }),
    ])
      .then(([t, d]) => {
        if (cancelled) return;
        setTrend(t);
        setDist(d);
      })
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [startDate, endDate, cinemaId]);

  return (
    <div>
      <PageHeader
        index="02 · sentiment"
        title="Sentimento."
        caption="Polaridade média (-1 a +1) das mensagens, ao longo do tempo e em distribuição."
      />
      <div className="mb-6">
        <FiltersBar />
      </div>
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <SentimentTimeline data={trend} loading={loading} />
        </div>
        <SentimentDonut data={dist} loading={loading} />
      </div>
    </div>
  );
}
