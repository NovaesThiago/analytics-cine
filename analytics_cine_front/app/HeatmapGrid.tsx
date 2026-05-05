'use client';

import type { HeatmapCell } from '@/analytics-api';

interface Props {
  data: HeatmapCell[];
  loading: boolean;
}

const DAY_LABELS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export function HeatmapGrid({ data, loading }: Props) {
  // Constrói matriz [dow][hour] => count
  const matrix: number[][] = Array.from({ length: 7 }, () => Array(24).fill(0));
  let max = 0;
  for (const cell of data) {
    matrix[cell.day_of_week][cell.hour] = cell.count;
    if (cell.count > max) max = cell.count;
  }

  function intensity(count: number): string {
    if (max === 0) return 'rgba(99, 102, 241, 0)';
    const ratio = count / max;
    return `rgba(99, 102, 241, ${0.05 + 0.85 * ratio})`;
  }

  return (
    <div className="glass rounded-2xl p-6 border border-white/20 dark:border-white/10 overflow-x-auto">
      <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
        Atividade por Dia × Hora
      </h3>
      {loading ? (
        <div className="h-64 flex items-center justify-center">
          <div className="animate-pulse text-gray-400">Carregando...</div>
        </div>
      ) : data.length === 0 ? (
        <div className="h-64 flex items-center justify-center">
          <p className="text-gray-400">Sem dados</p>
        </div>
      ) : (
        <div className="inline-block min-w-full">
          <div className="grid" style={{ gridTemplateColumns: 'auto repeat(24, minmax(20px, 1fr))', gap: '2px' }}>
            <div />
            {Array.from({ length: 24 }, (_, h) => (
              <div key={h} className="text-[10px] text-gray-500 text-center">
                {h}
              </div>
            ))}
            {DAY_LABELS.map((day, dow) => (
              <div key={dow} className="contents">
                <div className="text-xs text-gray-500 pr-2 flex items-center">{day}</div>
                {Array.from({ length: 24 }, (_, h) => (
                  <div
                    key={h}
                    title={`${day} ${h}h: ${matrix[dow][h]} mensagens`}
                    className="aspect-square rounded-sm"
                    style={{ background: intensity(matrix[dow][h]) }}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
