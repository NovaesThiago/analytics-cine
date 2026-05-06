'use client';

import { Treemap, ResponsiveContainer, Tooltip } from 'recharts';
import type { TopicCount } from '@/analytics-api';

interface Props {
  data: TopicCount[];
  loading: boolean;
  onSelect?: (topic: string) => void;
}

function colorForSentiment(score: number): string {
  // -1 vermelho, 0 cinza, +1 verde
  if (score > 0.2) return '#10b981';
  if (score < -0.2) return '#ef4444';
  return '#6366f1';
}

export function TopicsTreemap({ data, loading, onSelect }: Props) {
  const treemapData = data.map((t) => ({
    name: t.topic,
    size: t.count,
    sentiment: t.avg_sentiment,
  }));

  return (
    <div className="glass rounded-2xl p-6 border border-white/20 dark:border-white/10">
      <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
        Tópicos em Destaque
      </h3>
      {loading ? (
        <div className="h-96 flex items-center justify-center">
          <div className="animate-pulse text-gray-400">Carregando...</div>
        </div>
      ) : data.length === 0 ? (
        <div className="h-96 flex items-center justify-center">
          <p className="text-gray-400">Sem tópicos no período</p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={384}>
          <Treemap
            data={treemapData}
            dataKey="size"
            nameKey="name"
            stroke="rgba(255,255,255,0.5)"
            content={(props: { x?: number; y?: number; width?: number; height?: number; name?: string; sentiment?: number }) => {
              const { x = 0, y = 0, width = 0, height = 0, name = '', sentiment = 0 } = props;
              const fill = colorForSentiment(sentiment);
              return (
                <g style={{ cursor: onSelect ? 'pointer' : 'default' }} onClick={() => onSelect?.(name)}>
                  <rect x={x} y={y} width={width} height={height} fill={fill} fillOpacity={0.7} stroke="rgba(255,255,255,0.4)" />
                  {width > 60 && height > 24 ? (
                    <text x={x + 6} y={y + 18} fill="#fff" fontSize={12} fontWeight={600}>
                      {name}
                    </text>
                  ) : null}
                </g>
              );
            }}
          >
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(30, 30, 30, 0.9)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '8px',
                color: '#fff',
              }}
              formatter={(value: number, _name: string, payload: { payload: { name: string; sentiment: number } }) => {
                return [`${value} mensagens · sent ${payload.payload.sentiment.toFixed(2)}`, payload.payload.name];
              }}
            />
          </Treemap>
        </ResponsiveContainer>
      )}
    </div>
  );
}
