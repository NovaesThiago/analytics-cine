'use client';

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import type { SentimentDistribution } from '@/analytics-api';

const COLORS: Record<string, string> = {
  positivo: '#10b981',
  neutro: '#94a3b8',
  negativo: '#ef4444',
};

interface Props {
  data: SentimentDistribution[];
  loading: boolean;
}

export function SentimentDonut({ data, loading }: Props) {
  return (
    <div className="glass rounded-2xl p-6 border border-white/20 dark:border-white/10">
      <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
        Distribuição de Sentimento
      </h3>
      {loading ? (
        <div className="h-80 flex items-center justify-center">
          <div className="animate-pulse text-gray-400">Carregando...</div>
        </div>
      ) : data.length === 0 ? (
        <div className="h-80 flex items-center justify-center">
          <p className="text-gray-400">Sem dados</p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={320}>
          <PieChart>
            <Pie data={data} dataKey="count" nameKey="label" cx="50%" cy="50%" innerRadius={60} outerRadius={110} paddingAngle={2}>
              {data.map((entry, idx) => (
                <Cell key={idx} fill={COLORS[entry.label] ?? '#6366f1'} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(30, 30, 30, 0.9)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '8px',
              }}
              labelStyle={{ color: '#fff' }}
            />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
