'use client';

import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { HourlyCount } from '@/analytics-api';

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
    <div className="glass rounded-2xl p-6 border border-white/20 dark:border-white/10">
      <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
        Distribuição por Hora
      </h3>
      
      {loading ? (
        <div className="h-80 flex items-center justify-center">
          <div className="animate-pulse text-gray-400">Carregando...</div>
        </div>
      ) : displayData.length === 0 ? (
        <div className="h-80 flex items-center justify-center">
          <p className="text-gray-400">Sem dados disponíveis</p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={320}>
          <AreaChart data={displayData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
            <defs>
              <linearGradient id="colorArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.1} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(100, 100, 100, 0.1)" />
            <XAxis 
              dataKey="hour" 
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
            <Area
              type="monotone"
              dataKey="count"
              stroke="#3b82f6"
              fillOpacity={1}
              fill="url(#colorArea)"
              isAnimationActive={true}
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
