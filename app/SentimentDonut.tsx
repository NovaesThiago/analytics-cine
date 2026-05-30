'use client';

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import type { SentimentDistribution } from '@/analytics-api';
import { SENTIMENT, TOOLTIP_STYLE, TOOLTIP_LABEL_STYLE, TOOLTIP_ITEM_STYLE } from './chart-theme';

interface Props {
  data: SentimentDistribution[];
  loading: boolean;
}

export function SentimentDonut({ data, loading }: Props) {
  return (
    <div className="cine-card cine-card-hover p-6">
      <h3 className="font-display text-lg font-bold mb-4 text-ink">
        Distribuição de Sentimento
      </h3>
      {loading ? (
        <div className="h-80 flex items-center justify-center">
          <div className="animate-pulse text-muted">Carregando...</div>
        </div>
      ) : data.length === 0 ? (
        <div className="h-80 flex items-center justify-center">
          <p className="text-muted">Sem dados</p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={320}>
          <PieChart>
            <Pie
              data={data}
              dataKey="count"
              nameKey="label"
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={110}
              paddingAngle={2}
              stroke="#0e100a"
              strokeWidth={2}
            >
              {data.map((entry, idx) => (
                <Cell key={idx} fill={SENTIMENT[entry.label] ?? '#98a088'} />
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
