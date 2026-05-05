'use client';

import { useEffect, useState } from 'react';
import { analyticsAPI, type MovieBuzz } from '@/analytics-api';
import { useFilters } from '../FiltersContext';
import { FiltersBar } from '../FiltersBar';
import { MovieBuzzTable } from '../MovieBuzzTable';

export default function MoviesPage() {
  const { startDate, endDate, cinemaId } = useFilters();
  const [data, setData] = useState<MovieBuzz[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    analyticsAPI
      .getMovieBuzz({ startDate, endDate, cinemaId }, 50)
      .then((d) => !cancelled && setData(d))
      .catch(() => !cancelled && setData([]))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [startDate, endDate, cinemaId]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <h1 className="text-2xl font-bold">Filmes em Buzz</h1>
      <FiltersBar />
      <MovieBuzzTable data={data} loading={loading} />
    </div>
  );
}
