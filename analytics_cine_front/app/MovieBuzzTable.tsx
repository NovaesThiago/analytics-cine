'use client';

import type { MovieBuzz } from '@/analytics-api';

interface Props {
  data: MovieBuzz[];
  loading: boolean;
}

export function MovieBuzzTable({ data, loading }: Props) {
  return (
    <div className="border border-rule bg-paper">
      <header className="flex items-baseline justify-between px-5 py-3 hairline-b">
        <h3 className="font-mono text-[11px] tracking-[0.22em] uppercase text-ink">
          movies · buzz
        </h3>
        <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-ink-3">
          {data.length} titles
        </span>
      </header>

      {loading ? (
        <div className="h-64 flex items-center justify-center font-mono text-[10px] tracking-[0.22em] uppercase text-ink-3">
          — loading —
        </div>
      ) : data.length === 0 ? (
        <div className="h-64 flex items-center justify-center text-center font-mono text-[10.5px] text-ink-3 px-6">
          — no data — preencha as tabelas{' '}
          <code className="text-ink-2">movies</code> e{' '}
          <code className="text-ink-2">message_movie_mentions</code> —
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-paper-2/50">
                <Th w="36">№</Th>
                <Th>title</Th>
                <Th align="right">mentions</Th>
                <Th align="right">cinemas</Th>
                <Th align="right">sentiment</Th>
              </tr>
            </thead>
            <tbody>
              {data.map((m, i) => (
                <tr key={m.movie_id} className="hairline-b">
                  <Td mono>{String(i + 1).padStart(2, '0')}</Td>
                  <Td>
                    <span className="text-[13px] tracking-tight">{m.title}</span>
                  </Td>
                  <Td align="right" mono>
                    {m.mention_count.toLocaleString('pt-BR')}
                  </Td>
                  <Td align="right" mono>
                    {m.unique_cinemas}
                  </Td>
                  <Td align="right">
                    <span
                      className={`font-mono text-[11px] tabular ${
                        m.avg_sentiment > 0.2
                          ? 'text-ok'
                          : m.avg_sentiment < -0.2
                            ? 'text-alert'
                            : 'text-ink-3'
                      }`}
                    >
                      {m.avg_sentiment >= 0 ? '+' : ''}
                      {m.avg_sentiment.toFixed(2)}
                    </span>
                  </Td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Th({
  children,
  align = 'left',
  w,
}: {
  children: React.ReactNode;
  align?: 'left' | 'right';
  w?: string;
}) {
  return (
    <th
      style={{ width: w }}
      className={`font-mono text-[9.5px] tracking-[0.22em] uppercase text-ink-3 py-3 px-3 hairline-b ${
        align === 'right' ? 'text-right' : 'text-left'
      }`}
    >
      {children}
    </th>
  );
}

function Td({
  children,
  mono,
  align = 'left',
}: {
  children: React.ReactNode;
  mono?: boolean;
  align?: 'left' | 'right';
}) {
  return (
    <td
      className={`py-3 px-3 align-top text-[12.5px] ${align === 'right' ? 'text-right' : 'text-left'} ${
        mono ? 'font-mono text-[11px] tabular text-ink-2' : ''
      }`}
    >
      {children}
    </td>
  );
}
