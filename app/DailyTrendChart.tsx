'use client';

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { DailyCount } from '@/analytics-api';
import { CHART, TOOLTIP_STYLE, TOOLTIP_LABEL_STYLE, TOOLTIP_ITEM_STYLE } from './chart-theme';

interface DailyTrendChartProps {
  data: DailyCount[];
  loading: boolean;
}

export function DailyTrendChart({ data, loading }: DailyTrendChartProps) {
  return (
    <div className="cine-card cine-card-hover p-6">
      <h3 className="font-display text-lg font-bold mb-4 text-ink">
        Tendência Diária
      </h3>

      {loading ? (
        <div className="h-80 flex items-center justify-center">
          <div className="animate-pulse text-muted">Carregando...</div>
        </div>
      ) : data.length === 0 ? (
        <div className="h-80 flex items-center justify-center">
          <p className="text-muted">Sem dados disponíveis</p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={320}>
          <LineChart data={data} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={CHART.grid} />
            <XAxis dataKey="date" stroke={CHART.axis} style={{ fontSize: '12px' }} />
            <YAxis stroke={CHART.axis} style={{ fontSize: '12px' }} />
            <Tooltip
              contentStyle={TOOLTIP_STYLE}
              labelStyle={TOOLTIP_LABEL_STYLE}
              itemStyle={TOOLTIP_ITEM_STYLE}
              cursor={{ stroke: CHART.lime, strokeOpacity: 0.3 }}
            />
            <Line
              type="monotone"
              dataKey="count"
              stroke={CHART.lime}
              strokeWidth={3}
              dot={{ r: 3, fill: CHART.lime, strokeWidth: 0 }}
              activeDot={{ r: 6, fill: CHART.lime, stroke: '#0e100a', strokeWidth: 2 }}
              isAnimationActive
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
