'use client';

import { useFilters } from './FiltersContext';

export function FiltersBar() {
  const { startDate, endDate, cinemaId, setStartDate, setEndDate, setCinemaId } = useFilters();
  return (
    <div className="glass rounded-2xl p-4 border border-white/20 dark:border-white/10 flex flex-wrap gap-4 items-end">
      <label className="flex flex-col text-sm">
        <span className="text-gray-500 dark:text-gray-400 mb-1">De</span>
        <input
          type="date"
          value={startDate ?? ''}
          onChange={(e) => setStartDate(e.target.value || undefined)}
          className="px-3 py-2 rounded-lg bg-white/30 dark:bg-white/5 border border-white/30 dark:border-white/10"
        />
      </label>
      <label className="flex flex-col text-sm">
        <span className="text-gray-500 dark:text-gray-400 mb-1">Até</span>
        <input
          type="date"
          value={endDate ?? ''}
          onChange={(e) => setEndDate(e.target.value || undefined)}
          className="px-3 py-2 rounded-lg bg-white/30 dark:bg-white/5 border border-white/30 dark:border-white/10"
        />
      </label>
      <label className="flex flex-col text-sm flex-1 min-w-[180px]">
        <span className="text-gray-500 dark:text-gray-400 mb-1">Cinema (chat_id)</span>
        <input
          type="text"
          placeholder="Todos"
          value={cinemaId ?? ''}
          onChange={(e) => setCinemaId(e.target.value || undefined)}
          className="px-3 py-2 rounded-lg bg-white/30 dark:bg-white/5 border border-white/30 dark:border-white/10"
        />
      </label>
    </div>
  );
}
