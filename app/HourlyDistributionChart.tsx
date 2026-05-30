'use client';

import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { HourlyCount } from '@/analytics-api';
import { CHART, TOOLTIP_STYLE, TOOLTIP_LABEL_STYLE, TOOLTIP_ITEM_STYLE } from './chart-theme';

interface HourlyDistributionChartProps {
  data: HourlyCount[];
  loading: boolean;
}

export function HourlyDistributionChart({ data, loading }: HourlyDistributionChartProps) {
  const displayData = data.map(item => ({
    ...item,
    hour: `${String(item.hour).padStart(2, '0')}:00`,
  }));

  return (
    <div className="cine-card cine-card-hover p-6">
      <h3 className="font-display text-lg font-bold mb-4 text-ink">
        Distribuição por Hora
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
          <AreaChart data={displayData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
            <defs>
              <linearGradient id="colorArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={CHART.lime} stopOpacity={0.55} />
                <stop offset="95%" stopColor={CHART.lime} stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={CHART.grid} />
            <XAxis dataKey="hour" stroke={CHART.axis} style={{ fontSize: '12px' }} />
            <YAxis stroke={CHART.axis} style={{ fontSize: '12px' }} />
            <Tooltip
              contentStyle={TOOLTIP_STYLE}
              labelStyle={TOOLTIP_LABEL_STYLE}
              itemStyle={TOOLTIP_ITEM_STYLE}
              cursor={{ stroke: CHART.lime, strokeOpacity: 0.3 }}
            />
            <Area
              type="monotone"
              dataKey="count"
              stroke={CHART.lime}
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#colorArea)"
              isAnimationActive
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
