'use client';

import { useEffect, useState } from 'react';
import { analyticsAPI, type SentimentTrendPoint, type SentimentDistribution } from '@/analytics-api';
import { useFilters } from '../FiltersContext';
import { FiltersBar } from '../FiltersBar';
import { SentimentTimeline } from '../SentimentTimeline';
import { SentimentDonut } from '../SentimentDonut';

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
      .catch(() => {
        if (cancelled) return;
        setTrend([]);
        setDist([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [startDate, endDate, cinemaId]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <h1 className="text-2xl font-bold">Análise de Sentimento</h1>
      <FiltersBar />
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <SentimentTimeline data={trend} loading={loading} />
        </div>
        <SentimentDonut data={dist} loading={loading} />
      </div>
    </div>
  );
}
