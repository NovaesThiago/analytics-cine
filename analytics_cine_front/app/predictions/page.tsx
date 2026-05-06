'use client';

import { useEffect, useState } from 'react';
import { analyticsAPI, type Prediction } from '@/analytics-api';
import { PageHeader } from '../_ui/PageHeader';
import { Plate } from '../_ui/Plate';
import { Tag } from '../_ui/Status';

const KIND_OPTIONS = [
  { v: '', label: 'all kinds' },
  { v: 'volume_forecast', label: 'volume · forecast' },
  { v: 'sentiment_forecast', label: 'sentiment · forecast' },
  { v: 'movie_buzz', label: 'movie · buzz' },
  { v: 'emerging_topic', label: 'emerging · topic' },
];

export default function PredictionsPage() {
  const [data, setData] = useState<Prediction[]>([]);
  const [loading, setLoading] = useState(true);
  const [kind, setKind] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    analyticsAPI
      .getPredictions(kind || undefined)
      .then((d) => !cancelled && setData(d))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [kind]);

  return (
    <div>
      <PageHeader
        index="05 · predictions"
        title="Predições."
        caption="Forecasts e tópicos emergentes gerados pelos jobs noturnos."
        actions={<Tag>{data.length} rows</Tag>}
      />

      <div className="mb-6 border-y border-rule py-4 flex flex-wrap items-end gap-x-8 gap-y-3">
        <label className="flex flex-col">
          <span className="font-mono text-[9.5px] tracking-[0.22em] uppercase text-ink-3 mb-1">
            kind
          </span>
          <select value={kind} onChange={(e) => setKind(e.target.value)}>
            {KIND_OPTIONS.map((o) => (
              <option key={o.v} value={o.v}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <Plate variant="paper" title="ledger" index="P·01" meta={`${data.length} rows`} bodyClassName="p-0">
        {loading ? (
          <div className="py-12 text-center font-mono text-[10px] tracking-[0.22em] uppercase text-ink-3">
            — loading —
          </div>
        ) : data.length === 0 ? (
          <div className="py-12 text-center font-mono text-[10px] tracking-[0.22em] uppercase text-ink-3">
            — no predictions yet — fase 6 (forecast) populates this table —
          </div>
        ) : (
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-paper-2/50">
                <Th w="36">№</Th>
                <Th>kind</Th>
                <Th>scope</Th>
                <Th>target date</Th>
                <Th>model</Th>
                <Th>payload</Th>
                <Th align="right">generated</Th>
              </tr>
            </thead>
            <tbody>
              {data.map((p, i) => (
                <tr key={p.id} className="hairline-b">
                  <Td mono>{String(i + 1).padStart(2, '0')}</Td>
                  <Td>
                    <span className="text-[12.5px] tracking-tight text-accent">{p.kind}</span>
                  </Td>
                  <Td mono>{p.scope}</Td>
                  <Td mono>{new Date(p.target_date).toLocaleDateString('pt-BR')}</Td>
                  <Td mono>{p.model_version}</Td>
                  <Td>
                    <code className="font-mono text-[11px] text-ink-2 break-all">{p.payload}</code>
                  </Td>
                  <Td align="right" mono>
                    {new Date(p.generated_at).toLocaleString('pt-BR', { hour12: false })}
                  </Td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Plate>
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
