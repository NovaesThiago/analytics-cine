'use client';

import { createContext, useContext, useState, ReactNode } from 'react';

interface Filters {
  startDate?: string;   // YYYY-MM-DD
  endDate?: string;
  cinemaId?: string;
}

interface FiltersContextValue extends Filters {
  setStartDate: (v?: string) => void;
  setEndDate: (v?: string) => void;
  setCinemaId: (v?: string) => void;
}

const FiltersContext = createContext<FiltersContextValue | null>(null);

function isoDaysAgo(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
}

export function FiltersProvider({ children }: { children: ReactNode }) {
  const [startDate, setStartDate] = useState<string | undefined>(isoDaysAgo(30));
  const [endDate, setEndDate] = useState<string | undefined>(isoDaysAgo(0));
  const [cinemaId, setCinemaId] = useState<string | undefined>(undefined);

  return (
    <FiltersContext.Provider value={{ startDate, endDate, cinemaId, setStartDate, setEndDate, setCinemaId }}>
      {children}
    </FiltersContext.Provider>
  );
}

export function useFilters() {
  const ctx = useContext(FiltersContext);
  if (!ctx) throw new Error('useFilters precisa estar dentro de FiltersProvider');
  return ctx;
}
