'use client';

import { useEffect, useState } from 'react';
import { analyticsAPI, BotHealth, PipelineStage, LogEntry } from '@/analytics-api';
import { Activity, AlertTriangle, CheckCircle2, Cpu, Database, GitBranch, RefreshCw, Server, XCircle, Zap } from 'lucide-react';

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
    return () => {
      cancelled = true;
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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50 dark:from-slate-950 dark:via-slate-900 dark:to-purple-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400 bg-clip-text text-transparent mb-2">
              Saúde & Pipeline NLP
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Sondagem ao vivo do bot, do worker e do pipeline de NLP.
            </p>
          </div>
          <button
            onClick={runPredictions}
            disabled={running}
            className="px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white rounded-lg font-medium transition-all shadow-lg hover:shadow-xl flex items-center gap-2 disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${running ? 'animate-spin' : ''}`} />
            {running ? 'Rodando…' : 'Rodar predições'}
          </button>
        </div>

        {/* Status banner */}
        <div className="glass rounded-2xl p-6 border border-white/20 dark:border-white/10 flex flex-wrap items-center gap-x-8 gap-y-3">
          <StatusPill status={status} />
          <Field icon={<Activity className="w-4 h-4" />} k="Heartbeat" v={`${heartbeatAge}s atrás`} />
          <Field icon={<Server className="w-4 h-4" />} k="Uptime" v={health ? formatUptime(health.uptime_seconds) : '—'} />
          <Field icon={<Cpu className="w-4 h-4" />} k="Modelo" v={health?.model_version ?? '—'} />
          <Field icon={<GitBranch className="w-4 h-4" />} k="Build" v={health?.build_sha ?? '—'} />
          <Field icon={<AlertTriangle className="w-4 h-4" />} k="Erros 24h" v={health ? String(health.errors_24h) : '—'} />
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Latência do worker"
            value={health ? `${health.worker_latency_ms} ms` : '—'}
            icon={Zap}
            gradient="from-blue-500 to-blue-600"
          />
          <StatCard
            title="Profundidade da fila"
            value={health ? `${health.queue_depth} / ${health.queue_capacity}` : '—'}
            icon={Database}
            gradient="from-purple-500 to-purple-600"
          />
          <StatCard
            title="Anotações 30d"
            value="98.8 %"
            icon={CheckCircle2}
            gradient="from-emerald-500 to-emerald-600"
          />
          <StatCard
            title="Erros últimas 24h"
            value={health ? String(health.errors_24h) : '—'}
            icon={AlertTriangle}
            gradient="from-amber-500 to-amber-600"
          />
        </div>

        {/* Pipeline */}
        <div className="glass rounded-2xl p-6 border border-white/20 dark:border-white/10">
          <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
            Pipeline de NLP — completude por etapa
          </h3>
          <div className="space-y-4">
            {loading && <div className="text-gray-400 text-sm">Carregando…</div>}
            {!loading &&
              pipeline.map((p, i) => {
                const pct = p.total > 0 ? (p.done / p.total) * 100 : 0;
                const errRate = p.total > 0 ? (p.errors / p.total) * 100 : 0;
                const lagging = pct < 95;
                return (
                  <div key={p.stage} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">
                        <span className="text-gray-400 mr-2">{String(i + 1).padStart(2, '0')}</span>
                        {STAGE_LABELS[p.stage]}
                      </span>
                      <span className="text-gray-500 dark:text-gray-400">
                        {pct.toFixed(1)}% · {p.errors} err · {p.avg_latency_ms}ms
                      </span>
                    </div>
                    <div className="relative h-2 bg-gray-200/50 dark:bg-slate-800/50 rounded-full overflow-hidden">
                      <div
                        className={`absolute inset-y-0 left-0 rounded-full ${
                          lagging
                            ? 'bg-gradient-to-r from-amber-500 to-orange-500'
                            : 'bg-gradient-to-r from-blue-500 to-purple-500'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      {p.done.toLocaleString('pt-BR')} / {p.total.toLocaleString('pt-BR')}
                      {errRate > 0.01 && <span className="text-rose-500 ml-2">err {errRate.toFixed(2)}%</span>}
                    </div>
                  </div>
                );
              })}
          </div>
        </div>

        {/* Logs + diagnostics */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 glass rounded-2xl p-6 border border-white/20 dark:border-white/10">
            <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
              Eventos recentes
            </h3>
            <ul className="divide-y divide-white/10 max-h-[480px] overflow-y-auto">
              {logs.map((l) => (
                <li key={l.id} className="py-2 text-sm flex items-start gap-3">
                  <LogIcon level={l.level} />
                  <span className="text-xs text-gray-500 font-mono w-20 shrink-0 mt-0.5">
                    {new Date(l.ts).toLocaleTimeString('pt-BR', { hour12: false })}
                  </span>
                  <div className="flex-1">
                    <span className="text-gray-500 dark:text-gray-400">{l.source}</span>{' '}
                    <span className="text-gray-800 dark:text-gray-200">{l.message}</span>
                  </div>
                </li>
              ))}
              {!loading && logs.length === 0 && <li className="py-4 text-gray-400 text-sm">Sem logs.</li>}
            </ul>
          </div>

          <div className="glass rounded-2xl p-6 border border-white/20 dark:border-white/10">
            <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
              Diagnóstico
            </h3>
            <dl className="text-sm space-y-2">
              <Diag k="Região" v="sa-east-1" />
              <Diag k="DB" v="postgres 15.4 · pg-rio-01" />
              <Diag k="Vetor" v="pgvector 0.7.0 · 1024-d" />
              <Diag k="Embedding" v="voyage-3-lite" />
              <Diag k="Cron" v="0 3 * * *" />
              <Diag k="Última pred." v="2026-05-06 03:00:14" />
              <Diag k="Drift modelo" v="0.041 / 0.05" />
              <Diag k="CPU" v="22 %" />
              <Diag k="Memória" v="512 MB" />
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatusPill({ status }: { status: 'ok' | 'degraded' | 'down' }) {
  const map = {
    ok: { label: 'Bot online', color: 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300', dot: 'bg-emerald-500' },
    degraded: { label: 'Degradado', color: 'bg-amber-500/20 text-amber-700 dark:text-amber-300', dot: 'bg-amber-500' },
    down: { label: 'Fora do ar', color: 'bg-rose-500/20 text-rose-700 dark:text-rose-300', dot: 'bg-rose-500' },
  } as const;
  const it = map[status];
  return (
    <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium ${it.color}`}>
      <span className={`w-2 h-2 rounded-full ${it.dot} animate-pulse`} />
      {it.label}
    </span>
  );
}

function Field({ icon, k, v }: { icon: React.ReactNode; k: string; v: string }) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="text-gray-400">{icon}</span>
      <span className="text-gray-500 dark:text-gray-400">{k}:</span>
      <span className="text-gray-900 dark:text-white font-medium">{v}</span>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon: Icon,
  gradient,
}: {
  title: string;
  value: string;
  icon: React.ComponentType<{ className?: string }>;
  gradient: string;
}) {
  return (
    <div className="glass rounded-2xl p-6 border border-white/20 dark:border-white/10 hover:shadow-lg transition-all group">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-gray-600 dark:text-gray-400 text-sm font-medium mb-2">{title}</p>
          <p className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
            {value}
          </p>
        </div>
        <div className={`p-3 rounded-xl bg-gradient-to-br ${gradient} shadow-lg group-hover:shadow-xl transition-all`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </div>
  );
}

function LogIcon({ level }: { level: LogEntry['level'] }) {
  if (level === 'error') return <XCircle className="w-4 h-4 text-rose-500 mt-0.5" />;
  if (level === 'warn') return <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5" />;
  return <Activity className="w-4 h-4 text-gray-400 mt-0.5" />;
}

function Diag({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between items-baseline gap-3">
      <dt className="text-gray-500 dark:text-gray-400">{k}</dt>
      <dd className="font-medium text-right">{v}</dd>
    </div>
  );
}

function formatUptime(s: number): string {
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  return `${d}d ${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m`;
}
