'use client';

import { PieChart, Pie, Cell, Legend, Tooltip, ResponsiveContainer } from 'recharts';
import { CinemaCount } from '@/analytics-api';
import { CATEGORICAL, TOOLTIP_STYLE, TOOLTIP_LABEL_STYLE, TOOLTIP_ITEM_STYLE } from './chart-theme';

interface CinemaDistributionChartProps {
  data: CinemaCount[];
  loading: boolean;
}

export function CinemaDistributionChart({ data, loading }: CinemaDistributionChartProps) {
  const displayData = data.slice(0, 10);

  return (
    <div className="cine-card cine-card-hover p-6">
      <h3 className="font-display text-lg font-bold mb-4 text-ink">
        Distribuição de Cinemas
      </h3>

      {loading ? (
        <div className="h-80 flex items-center justify-center">
          <div className="animate-pulse text-muted">Carregando...</div>
        </div>
      ) : displayData.length === 0 ? (
        <div className="h-80 flex items-center justify-center">
          <p className="text-muted">Sem dados disponíveis</p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={320}>
          <PieChart>
            <Pie
              data={displayData}
              dataKey="count"
              nameKey="cinema_id"
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={100}
              paddingAngle={2}
              stroke="#0e100a"
              strokeWidth={2}
            >
              {displayData.map((_, index) => (
                <Cell key={`cell-${index}`} fill={CATEGORICAL[index % CATEGORICAL.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={TOOLTIP_STYLE}
              labelStyle={TOOLTIP_LABEL_STYLE}
              itemStyle={TOOLTIP_ITEM_STYLE}
            />
            <Legend wrapperStyle={{ fontSize: '12px' }} />
          </PieChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
