'use client';

import { useEffect, useState } from 'react';
import {
  analyticsAPI,
  BotHealth,
  PipelineStage,
  LogEntry,
} from '@/analytics-api';
import { PageHeader } from '../_ui/PageHeader';
import { Plate } from '../_ui/Plate';
import { Status, Tag } from '../_ui/Status';
import { StatPlate } from '../_ui/StatPlate';
import { Sparkline } from '../_ui/Sparkline';

const STAGE_LABELS: Record<PipelineStage['stage'], string> = {
  ingest: 'Ingest · raw',
  sentiment: 'Sentiment · classify',
  intent: 'Intent · classify',
  topics: 'Topics · extract',
  embed: 'Embed · 1024-d',
  predict: 'Predict · forecast',
};

export default function HealthPage() {
  const [health, setHealth] = useState<BotHealth | null>(null);
  const [pipeline, setPipeline] = useState<PipelineStage[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    Promise.all([
      analyticsAPI.getHealth(),
      analyticsAPI.getPipeline(),
      analyticsAPI.getLogs(20),
    ]).then(([h, p, l]) => {
      if (cancelled) return;
      setHealth(h);
      setPipeline(p);
      setLogs(l);
      setLoading(false);
    });
    const id = setInterval(() => setTick((t) => t + 1), 5_000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  async function runPredictions() {
    setRunning(true);
    await analyticsAPI.runPredictionsNow('daily');
    setRunning(false);
  }

  const status = health?.status ?? 'ok';
  const heartbeatAge = health
    ? Math.max(0, Math.floor((Date.now() - new Date(health.last_heartbeat).getTime()) / 1000))
    : 0;

  return (
    <div>
      <PageHeader
        index="07 · health"
        title={status === 'ok' ? 'Nominal.' : status === 'degraded' ? 'Degraded.' : 'Down.'}
        caption="Sondagem ao vivo do bot, do worker e do pipeline de NLP. Heartbeats em janelas de 5s."
        actions={
          <div className="flex items-center gap-3">
            <Tag>tick · {tick}</Tag>
            <button onClick={runPredictions} disabled={running} className="btn">
              {running ? 'running…' : 'run predictions'}
            </button>
          </div>
        }
      />

      {/* Live banner */}
      <div className="mb-8 flex flex-wrap items-baseline gap-x-10 gap-y-3 border border-rule px-6 py-4 bg-paper-2/40">
        <Status
          kind={status === 'ok' ? 'ok' : status === 'degraded' ? 'warn' : 'alert'}
          label={`bot · ${status}`}
          blink
        />
        <Field k="heartbeat" v={`${heartbeatAge}s ago`} />
        <Field k="uptime" v={health ? formatUptime(health.uptime_seconds) : '—'} />
        <Field k="model" v={health?.model_version ?? '—'} />
        <Field k="build" v={health?.build_sha ?? '—'} />
        <Field k="errors · 24h" v={health ? String(health.errors_24h) : '—'} />
      </div>

      {/* Stat plates */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 border-l border-t border-rule">
        <Cell index={0}>
          <StatPlate
            label="worker · latency"
            index="H·01"
            value={health ? health.worker_latency_ms.toString() : '—'}
            unit="ms"
            delta={{ value: '+8 / 10m', direction: 'flat' }}
            sparkline={<Sparkline data={[120, 132, 128, 144, 138, 142, 130, 142]} height={28} />}
          />
        </Cell>
        <Cell index={1}>
          <StatPlate
            label="queue · depth"
            index="H·02"
            value={health ? `${health.queue_depth}` : '—'}
            unit={`/ ${health?.queue_capacity ?? '—'}`}
            meta="capacity 1024"
          />
        </Cell>
        <Cell index={2}>
          <StatPlate
            label="annotations · 30d"
            index="H·03"
            value="98.8"
            unit="%"
            delta={{ value: '+0.4 / 7d', direction: 'up' }}
            sparkline={<Sparkline data={[97, 97.2, 97.8, 98.1, 98.4, 98.7, 98.8, 98.8]} height={28} color="var(--color-accent)" />}
          />
        </Cell>
        <Cell index={3}>
          <StatPlate
            label="errors · last 24h"
            index="H·04"
            value={health ? health.errors_24h.toString() : '—'}
            unit="evt"
            delta={{ value: '−2 / 24h', direction: 'up' }}
            sparkline={<Sparkline data={[12, 10, 14, 9, 8, 11, 7, 7]} height={28} color="var(--color-warn)" />}
          />
        </Cell>
      </div>

      {/* Pipeline */}
      <div className="mt-10">
        <Plate
          title="nlp pipeline · annotation completeness"
          index="H·05"
          meta={loading ? 'loading…' : `${pipeline.length} stages`}
          action={<Tag accent>worker</Tag>}
        >
          <div>
            <div className="grid grid-cols-[1fr_60px_1fr_60px_60px] gap-x-4 pb-2 hairline-b">
              <span className="font-mono text-[9.5px] tracking-[0.22em] uppercase text-ink-3">stage</span>
              <span className="font-mono text-[9.5px] tracking-[0.22em] uppercase text-ink-3 text-right">done</span>
              <span className="font-mono text-[9.5px] tracking-[0.22em] uppercase text-ink-3">progress</span>
              <span className="font-mono text-[9.5px] tracking-[0.22em] uppercase text-ink-3 text-right">err</span>
              <span className="font-mono text-[9.5px] tracking-[0.22em] uppercase text-ink-3 text-right">lat</span>
            </div>

            {pipeline.map((p, i) => {
              const pct = p.total > 0 ? (p.done / p.total) * 100 : 0;
              const errRate = p.total > 0 ? (p.errors / p.total) * 100 : 0;
              const lagging = pct < 95;
              return (
                <div
                  key={p.stage}
                  className="grid grid-cols-[1fr_60px_1fr_60px_60px] gap-x-4 items-center py-3 hairline-b reveal"
                  style={{ animationDelay: `${i * 40}ms` }}
                >
                  <div className="flex items-baseline gap-3 min-w-0">
                    <span className="font-mono text-[10px] tabular text-ink-3">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="text-[12.5px] tracking-tight">
                      {STAGE_LABELS[p.stage]}
                    </span>
                  </div>
                  <span className="font-mono text-[11px] tabular text-ink-2 text-right">
                    {pct.toFixed(1)}%
                  </span>
                  <div>
                    <div className="relative h-[3px] bg-rule">
                      <div
                        className="absolute inset-y-0 left-0"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: lagging ? 'var(--color-warn)' : 'var(--color-ink)',
                        }}
                      />
                    </div>
                    <div className="mt-1 font-mono text-[9.5px] tabular text-ink-3">
                      {p.done.toLocaleString('pt-BR')} / {p.total.toLocaleString('pt-BR')}
                    </div>
                  </div>
                  <span className={`font-mono text-[10.5px] tabular text-right ${errRate > 0.01 ? 'text-alert' : 'text-ink-3'}`}>
                    {p.errors}
                  </span>
                  <span className="font-mono text-[10.5px] tabular text-ink-2 text-right">
                    {p.avg_latency_ms} ms
                  </span>
                </div>
              );
            })}
          </div>
        </Plate>
      </div>

      {/* Logs */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-6">
        <Plate title="event log · recent" index="H·06" meta={`${logs.length} entries`}>
          <ul className="font-mono text-[11.5px] leading-relaxed">
            {logs.map((l, i) => (
              <li
                key={l.id}
                className="grid grid-cols-[68px_60px_1fr] gap-3 py-1.5 hairline-b items-baseline reveal"
                style={{ animationDelay: `${i * 25}ms` }}
              >
                <span className="text-ink-3 tabular">{formatHm(l.ts)}</span>
                <span
                  className={`uppercase tracking-[0.18em] text-[9.5px] ${
                    l.level === 'error' ? 'text-alert' : l.level === 'warn' ? 'text-warn' : 'text-ink-3'
                  }`}
                >
                  {l.level}
                </span>
                <span>
                  <span className="text-ink-3">{l.source}</span>
                  <span className="text-ink-3"> · </span>
                  <span className="text-ink-2">{l.message}</span>
                </span>
              </li>
            ))}
          </ul>
        </Plate>

        <Plate title="diagnostics" index="H·07">
          <dl className="grid grid-cols-[120px_1fr] gap-y-2 font-mono text-[11px]">
            <DT k="region" v="sa-east-1" />
            <DT k="db" v="postgres 15.4 · pg-rio-01" />
            <DT k="vector" v="pgvector 0.7.0 · 1024-d" />
            <DT k="embedding" v="voyage-3-lite" />
            <DT k="schedule" v="cron · 0 3 * * *" />
            <DT k="last predict" v="2026-05-06 03:00:14" />
            <DT k="model drift" v="0.041 / 0.05" alert={false} />
            <DT k="cpu" v="22%" />
            <DT k="rss" v="512 mb" />
          </dl>

          <div className="mt-5 hairline pt-4 flex items-baseline gap-3">
            <span className="dot dot-ok blip" />
            <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-ink-2">
              all green
            </span>
            <span className="ml-auto font-mono text-[10px] tabular text-ink-3">
              checked just now
            </span>
          </div>
        </Plate>
      </div>
    </div>
  );
}

function Cell({ index, children }: { index: number; children: React.ReactNode }) {
  return (
    <div className="border-r border-b border-rule reveal" style={{ animationDelay: `${index * 60}ms` }}>
      {children}
    </div>
  );
}

function Field({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex flex-col">
      <span className="font-mono text-[9.5px] tracking-[0.22em] uppercase text-ink-3">{k}</span>
      <span className="font-mono text-[12px] tabular text-ink mt-0.5">{v}</span>
    </div>
  );
}

function DT({ k, v, alert }: { k: string; v: string; alert?: boolean }) {
  return (
    <>
      <dt className="text-ink-3">{k}</dt>
      <dd className={`tabular ${alert ? 'text-alert' : 'text-ink-2'}`}>{v}</dd>
    </>
  );
}

function formatUptime(s: number): string {
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  return `${d}d ${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m`;
}

function formatHm(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString('pt-BR', { hour12: false, timeZone: 'America/Sao_Paulo' });
}
