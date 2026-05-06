'use client';

import { useEffect, useState } from 'react';
import { analyticsAPI, ExportJob } from '@/analytics-api';
import { Download, FileText, Camera, Mail, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';

const KIND_LABEL: Record<ExportJob['kind'], string> = {
  csv: 'CSV',
  pdf: 'PDF',
  snapshot: 'Snapshot',
};

const KIND_ICON: Record<ExportJob['kind'], React.ComponentType<{ className?: string }>> = {
  csv: FileText,
  pdf: FileText,
  snapshot: Camera,
};

const TEMPLATES: { kind: ExportJob['kind']; scope: string; description: string; gradient: string }[] = [
  { kind: 'csv',      scope: 'sentiment-trend / 30d',     description: 'Série temporal de sentimento (timestamps, agregados)', gradient: 'from-blue-500 to-blue-600' },
  { kind: 'csv',      scope: 'movies-buzz / 30d',         description: 'Menções a filmes com sentimento médio',                gradient: 'from-purple-500 to-purple-600' },
  { kind: 'csv',      scope: 'audit-log / current month', description: 'Todas as ações administrativas',                       gradient: 'from-pink-500 to-pink-600' },
  { kind: 'pdf',      scope: 'weekly-cinema:<id>',        description: 'Relatório por cinema (preencha o id)',                 gradient: 'from-emerald-500 to-emerald-600' },
  { kind: 'pdf',      scope: 'overview / 30d',            description: 'Snapshot consolidado para email',                      gradient: 'from-amber-500 to-amber-600' },
  { kind: 'snapshot', scope: 'overview view',             description: 'Link compartilhável da view atual',                    gradient: 'from-indigo-500 to-indigo-600' },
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50 dark:from-slate-950 dark:via-slate-900 dark:to-purple-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400 bg-clip-text text-transparent mb-2">
            Exports & Relatórios
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Dispare exports pontuais ou agende relatórios. Snapshots geram link compartilhável da view atual.
          </p>
        </div>

        {/* Templates */}
        <div className="glass rounded-2xl p-6 border border-white/20 dark:border-white/10">
          <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Templates</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {TEMPLATES.map((t) => {
              const key = `${t.kind}:${t.scope}`;
              const isCreating = creating === key;
              const Icon = KIND_ICON[t.kind];
              return (
                <div
                  key={key}
                  className="rounded-xl bg-white/30 dark:bg-white/5 border border-white/10 p-5 flex flex-col gap-3 hover:shadow-lg transition-all"
                >
                  <div className="flex items-center justify-between">
                    <div className={`p-2 rounded-lg bg-gradient-to-br ${t.gradient} shadow-md`}>
                      <Icon className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-white/40 dark:bg-slate-800/40">
                      {KIND_LABEL[t.kind]}
                    </span>
                  </div>
                  <div>
                    <div className="font-semibold mb-1">{t.scope}</div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{t.description}</p>
                  </div>
                  <button
                    disabled={isCreating}
                    onClick={() => trigger(t.kind, t.scope)}
                    className="mt-auto self-start px-4 py-1.5 rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white text-sm font-medium shadow-md disabled:opacity-50 inline-flex items-center gap-2"
                  >
                    {isCreating ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" /> Enfileirando…
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4" /> Gerar
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Job history */}
        <div className="glass rounded-2xl p-6 border border-white/20 dark:border-white/10 overflow-x-auto">
          <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Histórico de jobs</h3>
          {loading && <div className="text-gray-400 text-sm">Carregando…</div>}
          {!loading && jobs.length === 0 && (
            <div className="text-gray-400 text-center py-8">Nenhum job ainda.</div>
          )}
          {!loading && jobs.length > 0 && (
            <table className="w-full text-sm">
              <thead className="text-left text-gray-500 dark:text-gray-400 border-b border-white/10">
                <tr>
                  <th className="py-2">ID</th>
                  <th className="py-2">Tipo</th>
                  <th className="py-2">Escopo</th>
                  <th className="py-2">Pedido por</th>
                  <th className="py-2 text-right">Solicitado</th>
                  <th className="py-2">Status</th>
                  <th className="py-2 text-right"></th>
                </tr>
              </thead>
              <tbody>
                {jobs.map((j) => (
                  <tr key={j.id} className="border-b border-white/5 last:border-0">
                    <td className="py-2 font-mono text-xs">{j.id}</td>
                    <td className="py-2">
                      <span className="text-xs px-2 py-0.5 rounded-full bg-white/40 dark:bg-slate-800/40">
                        {KIND_LABEL[j.kind]}
                      </span>
                    </td>
                    <td className="py-2 font-mono text-xs">{j.scope}</td>
                    <td className="py-2 text-xs">{j.requested_by}</td>
                    <td className="py-2 text-right text-xs text-gray-500">
                      {new Date(j.requested_at).toLocaleString('pt-BR', { hour12: false })}
                    </td>
                    <td className="py-2">
                      <JobStatus status={j.status} />
                    </td>
                    <td className="py-2 text-right">
                      {j.status === 'done' && j.download_url ? (
                        <a
                          href={j.download_url}
                          className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:underline text-xs"
                        >
                          <Download className="w-3 h-3" /> Baixar
                        </a>
                      ) : (
                        <span className="text-xs text-gray-400">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Schedule + snapshot */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass rounded-2xl p-6 border border-white/20 dark:border-white/10">
            <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white inline-flex items-center gap-2">
              <Mail className="w-5 h-5 text-blue-500" /> Email digest semanal
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              Relatório semanal por cinema, enviado às segundas 08:00 BRT.
            </p>
            <dl className="grid grid-cols-2 gap-2 text-sm">
              <ScheduleRow k="Destinatários" v="3 endereços" />
              <ScheduleRow k="Próx. envio" v="2026-05-11 08:00" />
              <ScheduleRow k="Último envio" v="2026-05-04 08:00 ✓" />
              <ScheduleRow k="Formato" v="PDF + link CSV" />
            </dl>
            <button className="mt-4 px-4 py-2 rounded-lg bg-white/50 dark:bg-slate-800/50 border border-gray-300 dark:border-gray-600 text-sm font-medium hover:bg-white/70">
              Gerenciar inscritos
            </button>
          </div>

          <div className="glass rounded-2xl p-6 border border-white/20 dark:border-white/10">
            <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white inline-flex items-center gap-2">
              <Camera className="w-5 h-5 text-purple-500" /> Snapshot compartilhável
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              Gere um link da view atual com filtros aplicados. Snapshots ficam disponíveis por 30 dias.
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                readOnly
                defaultValue="https://acb.brnx.com.br/s/k7d2-9q1c-x"
                className="flex-1 px-3 py-2 rounded-lg bg-white/50 dark:bg-slate-800/50 border border-gray-300 dark:border-gray-600 text-sm font-mono"
              />
              <button className="px-4 py-2 rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white text-sm font-medium shadow-md">
                Copiar
              </button>
            </div>
            <p className="mt-3 text-xs text-gray-500">Expira em 2026-06-05 · visível sem login</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function JobStatus({ status }: { status: ExportJob['status'] }) {
  const map = {
    queued:  { cls: 'bg-slate-500/20 text-slate-700 dark:text-slate-300',   label: 'Na fila',  icon: <Loader2 className="w-3 h-3" /> },
    running: { cls: 'bg-amber-500/20 text-amber-700 dark:text-amber-300',   label: 'Rodando',  icon: <Loader2 className="w-3 h-3 animate-spin" /> },
    done:    { cls: 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300', label: 'Pronto', icon: <CheckCircle2 className="w-3 h-3" /> },
    failed:  { cls: 'bg-rose-500/20 text-rose-700 dark:text-rose-300',       label: 'Falhou',   icon: <AlertCircle className="w-3 h-3" /> },
  } as const;
  const it = map[status];
  return (
    <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full ${it.cls}`}>
      {it.icon}
      {it.label}
    </span>
  );
}

function ScheduleRow({ k, v }: { k: string; v: string }) {
  return (
    <>
      <dt className="text-gray-500 dark:text-gray-400">{k}</dt>
      <dd className="font-medium">{v}</dd>
    </>
  );
}
