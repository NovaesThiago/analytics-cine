'use client';

import { useFilters } from './FiltersContext';

export function FiltersBar() {
  const { startDate, endDate, cinemaId, setStartDate, setEndDate, setCinemaId } = useFilters();
  return (
    <div className="cine-card p-4 flex flex-wrap gap-4 items-end">
      <label className="flex flex-col text-sm">
        <span className="text-xs font-semibold text-muted mb-1.5 uppercase tracking-wide">De</span>
        <input
          type="date"
          value={startDate ?? ''}
          onChange={(e) => setStartDate(e.target.value || undefined)}
          className="input-cine"
        />
      </label>
      <label className="flex flex-col text-sm">
        <span className="text-xs font-semibold text-muted mb-1.5 uppercase tracking-wide">Até</span>
        <input
          type="date"
          value={endDate ?? ''}
          onChange={(e) => setEndDate(e.target.value || undefined)}
          className="input-cine"
        />
      </label>
      <label className="flex flex-col text-sm flex-1 min-w-[180px]">
        <span className="text-xs font-semibold text-muted mb-1.5 uppercase tracking-wide">Cinema (chat_id)</span>
        <input
          type="text"
          placeholder="Todos"
          value={cinemaId ?? ''}
          onChange={(e) => setCinemaId(e.target.value || undefined)}
          className="input-cine"
        />
      </label>
    </div>
  );
}
