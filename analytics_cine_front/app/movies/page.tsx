'use client';

import { useEffect, useState } from 'react';
import { analyticsAPI, type MovieBuzz } from '@/analytics-api';
import { useFilters } from '../FiltersContext';
import { FiltersBar } from '../FiltersBar';
import { MovieBuzzTable } from '../MovieBuzzTable';
import { PageHeader } from '../_ui/PageHeader';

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
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [startDate, endDate, cinemaId]);

  return (
    <div>
      <PageHeader
        index="04 · movies"
        title="Buzz por filme."
        caption="Menções a filmes detectadas, com sentimento médio e cobertura entre cinemas."
      />
      <div className="mb-6">
        <FiltersBar />
      </div>
      <MovieBuzzTable data={data} loading={loading} />
    </div>
  );
}
