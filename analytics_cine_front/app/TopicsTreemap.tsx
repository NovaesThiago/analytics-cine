'use client';

import { Treemap, ResponsiveContainer, Tooltip } from 'recharts';
import type { TopicCount } from '@/analytics-api';

interface Props {
  data: TopicCount[];
  loading: boolean;
  onSelect?: (topic: string) => void;
}

function shadeFor(score: number): string {
  if (score > 0.2) return 'var(--color-ok)';
  if (score < -0.2) return 'var(--color-alert)';
  return 'var(--color-ink-2)';
}

export function TopicsTreemap({ data, loading, onSelect }: Props) {
  const treemapData = data.map((t) => ({
    name: t.topic,
    size: t.count,
    sentiment: t.avg_sentiment,
  }));

  return (
    <div className="border border-rule bg-paper p-5">
      <header className="flex items-baseline justify-between mb-4 hairline-b pb-2">
        <h3 className="font-mono text-[11px] tracking-[0.22em] uppercase text-ink">
          topics · prominence
        </h3>
        <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-ink-3">
          {data.length} topics
        </span>
      </header>
      {loading ? (
        <div className="h-96 flex items-center justify-center font-mono text-[10px] tracking-[0.22em] uppercase text-ink-3">
          — loading —
        </div>
      ) : data.length === 0 ? (
        <div className="h-96 flex items-center justify-center font-mono text-[10px] tracking-[0.22em] uppercase text-ink-3">
          — no topics in window —
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={420}>
          <Treemap
            data={treemapData}
            dataKey="size"
            nameKey="name"
            stroke="var(--color-paper)"
            content={(props: { x?: number; y?: number; width?: number; height?: number; name?: string; sentiment?: number }) => {
              const { x = 0, y = 0, width = 0, height = 0, name = '', sentiment = 0 } = props;
              const fill = shadeFor(sentiment);
              const op = 0.32 + Math.min(0.55, Math.abs(sentiment) * 0.55);
              return (
                <g style={{ cursor: onSelect ? 'pointer' : 'default' }} onClick={() => onSelect?.(name)}>
                  <rect
                    x={x}
                    y={y}
                    width={width}
                    height={height}
                    fill={fill}
                    fillOpacity={op}
                    stroke="var(--color-paper)"
                    strokeWidth={1.5}
                  />
                  {width > 70 && height > 26 ? (
                    <>
                      <text
                        x={x + 8}
                        y={y + 18}
                        fill="var(--color-ink)"
                        fontSize={11}
                        fontFamily="var(--font-mono)"
                        fontWeight={500}
                      >
                        {name}
                      </text>
                      {height > 44 && (
                        <text
                          x={x + 8}
                          y={y + 32}
                          fill="var(--color-ink-3)"
                          fontSize={9}
                          fontFamily="var(--font-mono)"
                        >
                          {sentiment >= 0 ? '+' : ''}
                          {sentiment.toFixed(2)}
                        </text>
                      )}
                    </>
                  ) : null}
                </g>
              );
            }}
          >
            <Tooltip
              formatter={(value: number, _name: string, payload: { payload: { name: string; sentiment: number } }) => {
                return [`${value} msg · ${payload.payload.sentiment.toFixed(2)}`, payload.payload.name];
              }}
            />
          </Treemap>
        </ResponsiveContainer>
      )}
    </div>
  );
}
