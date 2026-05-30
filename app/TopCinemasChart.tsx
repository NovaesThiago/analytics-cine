'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { CinemaCount } from '@/analytics-api';
import { CHART, TOOLTIP_STYLE, TOOLTIP_LABEL_STYLE, TOOLTIP_ITEM_STYLE } from './chart-theme';

interface TopCinemasChartProps {
  data: CinemaCount[];
  loading: boolean;
}

export function TopCinemasChart({ data, loading }: TopCinemasChartProps) {
  const displayData = data.slice(0, 10);

  return (
    <div className="cine-card cine-card-hover p-6">
      <h3 className="font-display text-lg font-bold mb-4 text-ink">
        Top 10 Cinemas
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
          <BarChart data={displayData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
            <defs>
              <linearGradient id="barLime" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={CHART.lime} />
                <stop offset="100%" stopColor={CHART.forest} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={CHART.grid} />
            <XAxis
              dataKey="cinema_id"
              stroke={CHART.axis}
              style={{ fontSize: '11px' }}
              angle={-45}
              textAnchor="end"
              height={80}
            />
            <YAxis stroke={CHART.axis} style={{ fontSize: '12px' }} />
            <Tooltip
              contentStyle={TOOLTIP_STYLE}
              labelStyle={TOOLTIP_LABEL_STYLE}
              itemStyle={TOOLTIP_ITEM_STYLE}
              cursor={{ fill: 'rgba(197,245,74,0.08)' }}
            />
            <Bar dataKey="count" fill="url(#barLime)" radius={[8, 8, 0, 0]} isAnimationActive />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
