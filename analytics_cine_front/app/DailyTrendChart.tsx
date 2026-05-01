'use client';

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { DailyCount } from '@/analytics-api';

interface DailyTrendChartProps {
  data: DailyCount[];
  loading: boolean;
}

export function DailyTrendChart({ data, loading }: DailyTrendChartProps) {
  return (
    <div className="glass rounded-2xl p-6 border border-white/20 dark:border-white/10">
      <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
        Tendência Diária
      </h3>
      
      {loading ? (
        <div className="h-80 flex items-center justify-center">
          <div className="animate-pulse text-gray-400">Carregando...</div>
        </div>
      ) : data.length === 0 ? (
        <div className="h-80 flex items-center justify-center">
          <p className="text-gray-400">Sem dados disponíveis</p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={320}>
          <LineChart data={data} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(100, 100, 100, 0.1)" />
            <XAxis 
              dataKey="date" 
              stroke="rgba(100, 100, 100, 0.5)"
              style={{ fontSize: '12px' }}
            />
            <YAxis 
              stroke="rgba(100, 100, 100, 0.5)"
              style={{ fontSize: '12px' }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(30, 30, 30, 0.9)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '8px',
              }}
              labelStyle={{ color: '#fff' }}
            />
            <Line
              type="monotone"
              dataKey="count"
              stroke="url(#colorGradient)"
              strokeWidth={3}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
              isAnimationActive={true}
            />
            <defs>
              <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" />
                <stop offset="95%" stopColor="#8b5cf6" />
              </linearGradient>
            </defs>
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
