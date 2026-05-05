'use client';

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import type { SentimentTrendPoint } from '@/analytics-api';

interface Props {
  data: SentimentTrendPoint[];
  loading: boolean;
}

export function SentimentTimeline({ data, loading }: Props) {
  return (
    <div className="glass rounded-2xl p-6 border border-white/20 dark:border-white/10">
      <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
        Sentimento ao Longo do Tempo
      </h3>
      {loading ? (
        <div className="h-80 flex items-center justify-center">
          <div className="animate-pulse text-gray-400">Carregando...</div>
        </div>
      ) : data.length === 0 ? (
        <div className="h-80 flex items-center justify-center">
          <p className="text-gray-400">Sem dados — o worker NLP já rodou?</p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={320}>
          <LineChart data={data} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(100, 100, 100, 0.1)" />
            <XAxis dataKey="date" stroke="rgba(100, 100, 100, 0.5)" style={{ fontSize: '12px' }} />
            <YAxis domain={[-1, 1]} stroke="rgba(100, 100, 100, 0.5)" style={{ fontSize: '12px' }} />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(30, 30, 30, 0.9)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '8px',
              }}
              labelStyle={{ color: '#fff' }}
              formatter={(value: number, name: string) => {
                if (name === 'avg_sentiment') return [value.toFixed(3), 'Sentimento médio'];
                return [value, 'Mensagens'];
              }}
            />
            <ReferenceLine y={0} stroke="rgba(150,150,150,0.4)" strokeDasharray="4 4" />
            <Line type="monotone" dataKey="avg_sentiment" stroke="#10b981" strokeWidth={3} dot={{ r: 3 }} />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
