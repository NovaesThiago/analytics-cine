'use client';

import { useEffect, useState } from 'react';
import { analyticsAPI, ExportJob } from '@/analytics-api';
import { PageHeader } from '../_ui/PageHeader';
import { Plate } from '../_ui/Plate';
import { Status, Tag } from '../_ui/Status';

const KIND_LABEL: Record<ExportJob['kind'], string> = {
  csv: 'CSV',
  pdf: 'PDF',
  snapshot: 'SNAPSHOT',
};

const TEMPLATES: { kind: ExportJob['kind']; scope: string; description: string }[] = [
  { kind: 'csv',      scope: 'sentiment-trend / 30d',     description: 'série temporal de sentimento (timestamps, agregados)' },
  { kind: 'csv',      scope: 'movies-buzz / 30d',         description: 'menções a filmes com sentimento médio' },
  { kind: 'csv',      scope: 'audit-log / current month', description: 'todas as ações administrativas' },
  { kind: 'pdf',      scope: 'weekly-cinema:<id>',         description: 'relatório por cinema (preencha o id)' },
  { kind: 'pdf',      scope: 'overview / 30d',             description: 'snapshot consolidado para email' },
  { kind: 'snapshot', scope: 'overview view',              description: 'link compartilhável da view atual' },
];

export default function ExportsPage() {
  const [jobs, setJobs] = useState<ExportJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState<string | null>(null);

  async function reload() {
    const r = await analyticsAPI.getExports();
    setJobs(r);
  }

  useEffect(() => {
    setLoading(true);
    reload().finally(() => setLoading(false));
    const id = setInterval(reload, 8_000);
    return () => clearInterval(id);
  }, []);

  async function trigger(kind: ExportJob['kind'], scope: string) {
    setCreating(`${kind}:${scope}`);
    await analyticsAPI.createExport({ kind, scope });
    await reload();
    setCreating(null);
  }

  const running = jobs.filter((j) => j.status === 'running' || j.status === 'queued').length;
  const done = jobs.filter((j) => j.status === 'done').length;
  const failed = jobs.filter((j) => j.status === 'failed').length;

  return (
    <div>
      <PageHeader
        index="09 · exports"
        title="Exports & relatórios."
        caption="Disparar exports pontuais ou agendar relatórios. Snapshots geram link compartilhável da view atual."
        actions={
          <div className="flex gap-3">
            {running > 0 && <Tag accent>{running} running</Tag>}
            <Tag>{done} done</Tag>
            {failed > 0 && (
              <Tag>
                <span className="text-alert">{failed} failed</span>
              </Tag>
            )}
          </div>
        }
      />

      {/* Templates */}
      <Plate title="templates · trigger" index="X·01" meta={`${TEMPLATES.length}`}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-rule">
          {TEMPLATES.map((t, i) => {
            const key = `${t.kind}:${t.scope}`;
            const isCreating = creating === key;
            return (
              <div key={key} className="bg-paper p-5 flex flex-col gap-3">
                <div className="flex items-baseline justify-between">
                  <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-ink-3">
                    T·{String(i + 1).padStart(2, '0')}
                  </span>
                  <Tag accent>{KIND_LABEL[t.kind]}</Tag>
                </div>
                <div>
                  <div className="font-mono text-[12px] text-ink mb-1.5">{t.scope}</div>
                  <p className="text-[12px] leading-relaxed text-ink-2">{t.description}</p>
                </div>
                <button
                  className="btn mt-auto self-start"
                  disabled={isCreating}
                  onClick={() => trigger(t.kind, t.scope)}
                >
                  {isCreating ? 'queueing…' : 'generate'}
                </button>
              </div>
            );
          })}
        </div>
      </Plate>

      {/* Jobs */}
      <div className="mt-8">
        <Plate
          title="jobs · history"
          index="X·02"
          meta={`${jobs.length} total`}
          bodyClassName="p-0"
        >
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-paper-2/50">
                <Th w="36">№</Th>
                <Th>id</Th>
                <Th>kind</Th>
                <Th>scope</Th>
                <Th>requested by</Th>
                <Th align="right">requested at</Th>
                <Th align="right">completed</Th>
                <Th>status</Th>
                <Th align="right" />
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={9} className="text-center py-12 font-mono text-[10px] tracking-[0.22em] uppercase text-ink-3">
                    — loading —
                  </td>
                </tr>
              )}
              {!loading && jobs.length === 0 && (
                <tr>
                  <td colSpan={9} className="text-center py-12 font-mono text-[10px] tracking-[0.22em] uppercase text-ink-3">
                    — no jobs yet —
                  </td>
                </tr>
              )}
              {!loading &&
                jobs.map((j, i) => (
                  <tr key={j.id} className="hairline-b">
                    <Td mono>{String(i + 1).padStart(2, '0')}</Td>
                    <Td mono>{j.id}</Td>
                    <Td>
                      <Tag>{KIND_LABEL[j.kind]}</Tag>
                    </Td>
                    <Td mono>{j.scope}</Td>
                    <Td mono>{j.requested_by}</Td>
                    <Td align="right" mono>
                      {new Date(j.requested_at).toLocaleString('pt-BR', { hour12: false })}
                    </Td>
                    <Td align="right" mono>
                      {j.completed_at
                        ? new Date(j.completed_at).toLocaleString('pt-BR', { hour12: false })
                        : '—'}
                    </Td>
                    <Td>
                      <Status
                        kind={
                          j.status === 'done'
                            ? 'ok'
                            : j.status === 'failed'
                              ? 'alert'
                              : j.status === 'running'
                                ? 'warn'
                                : 'idle'
                        }
                        label={j.status}
                        blink={j.status === 'running'}
                      />
                    </Td>
                    <Td align="right">
                      {j.status === 'done' && j.download_url ? (
                        <a
                          href={j.download_url}
                          className="font-mono text-[10px] tracking-[0.22em] uppercase text-accent hover:text-ink transition-colors"
                        >
                          download ↓
                        </a>
                      ) : (
                        <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-ink-3">
                          —
                        </span>
                      )}
                    </Td>
                  </tr>
                ))}
            </tbody>
          </table>
        </Plate>
      </div>

      {/* Schedule note */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Plate title="scheduled · email digest" index="X·03">
          <p className="text-[12.5px] leading-relaxed text-ink-2">
            Relatório semanal por cinema, enviado às segundas 08:00 BRT.
          </p>
          <div className="mt-4 grid grid-cols-2 gap-4 font-mono text-[11px]">
            <Row k="recipients" v="3 endereços" />
            <Row k="next run" v="2026-05-11 08:00" />
            <Row k="last run" v="2026-05-04 08:00 ✓" />
            <Row k="format" v="PDF + CSV link" />
          </div>
          <button className="btn mt-5">manage subscribers</button>
        </Plate>

        <Plate title="snapshots · shareable" index="X·04">
          <p className="text-[12.5px] leading-relaxed text-ink-2">
            Gere um link da view atual com filtros aplicados. Snapshots
            ficam disponíveis por 30 dias.
          </p>
          <div className="mt-4 flex gap-2">
            <input
              type="text"
              readOnly
              defaultValue="https://acb.brnx.com.br/s/k7d2-9q1c-x"
              className="flex-1"
            />
            <button className="btn">copy</button>
          </div>
          <div className="mt-3 font-mono text-[10px] tabular text-ink-3">
            expires · 2026-06-05 · viewable without login
          </div>
        </Plate>
      </div>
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

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-baseline gap-3">
      <span className="text-ink-3 w-24">{k}</span>
      <span className="text-ink-2 tabular flex-1">{v}</span>
    </div>
  );
}
