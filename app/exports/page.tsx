'use client';

import { useEffect, useState } from 'react';
import { analyticsAPI, ExportJob, apiURL } from '@/analytics-api';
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
  { kind: 'csv',      scope: 'sentiment-trend / 30d',     description: 'Série temporal de sentimento (timestamps, agregados)', gradient: 'from-lime to-lime-deep' },
  { kind: 'csv',      scope: 'movies-buzz / 30d',         description: 'Menções a filmes com sentimento médio',                gradient: 'from-lime to-lime-deep' },
  { kind: 'csv',      scope: 'audit-log / current month', description: 'Todas as ações administrativas',                       gradient: 'from-lime to-lime-deep' },
  { kind: 'pdf',      scope: 'weekly-cinema:<id>',        description: 'Relatório por cinema (preencha o id)',                 gradient: 'from-lime to-lime-deep' },
  { kind: 'pdf',      scope: 'overview / 30d',            description: 'Snapshot consolidado para email',                      gradient: 'from-lime to-lime-deep' },
  { kind: 'snapshot', scope: 'overview view',             description: 'Link compartilhável da view atual',                    gradient: 'from-lime to-lime-deep' },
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
    <div className="min-h-screen bg-gradient-to-br from-transparent via-transparent to-transparent dark:from-transparent dark:via-transparent dark:to-transparent">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div>
          <h1 className="font-display text-4xl font-extrabold tracking-tight text-ink mb-2">
            Exports & Relatórios
          </h1>
          <p className="text-muted dark:text-muted">
            Dispare exports pontuais ou agende relatórios. Snapshots geram link compartilhável da view atual.
          </p>
        </div>

        {/* Templates */}
        <div className="glass rounded-2xl p-6 border border-white/20 dark:border-white/10">
          <h3 className="text-lg font-semibold mb-4 text-ink dark:text-ink">Templates</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {TEMPLATES.map((t) => {
              const key = `${t.kind}:${t.scope}`;
              const isCreating = creating === key;
              const Icon = KIND_ICON[t.kind];
              return (
                <div
                  key={key}
                  className="rounded-xl bg-surface-2 dark:bg-white/5 border border-white/10 p-5 flex flex-col gap-3 hover:shadow-lg transition-all"
                >
                  <div className="flex items-center justify-between">
                    <div className={`p-2 rounded-lg bg-gradient-to-br ${t.gradient} shadow-md`}>
                      <Icon className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-white/40 dark:bg-surface-2">
                      {KIND_LABEL[t.kind]}
                    </span>
                  </div>
                  <div>
                    <div className="font-semibold mb-1">{t.scope}</div>
                    <p className="text-sm text-muted dark:text-muted">{t.description}</p>
                  </div>
                  <button
                    disabled={isCreating}
                    onClick={() => trigger(t.kind, t.scope)}
                    className="mt-auto self-start px-4 py-1.5 rounded-lg bg-gradient-to-r from-lime to-lime-deep hover:from-lime hover:to-lime-deep text-white text-sm font-medium shadow-md disabled:opacity-50 inline-flex items-center gap-2"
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
          <h3 className="text-lg font-semibold mb-4 text-ink dark:text-ink">Histórico de jobs</h3>
          {loading && <div className="text-muted text-sm">Carregando…</div>}
          {!loading && jobs.length === 0 && (
            <div className="text-muted text-center py-8">Nenhum job ainda.</div>
          )}
          {!loading && jobs.length > 0 && (
            <table className="w-full text-sm">
              <thead className="text-left text-muted dark:text-muted border-b border-white/10">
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
                      <span className="text-xs px-2 py-0.5 rounded-full bg-white/40 dark:bg-surface-2">
                        {KIND_LABEL[j.kind]}
                      </span>
                    </td>
                    <td className="py-2 font-mono text-xs">{j.scope}</td>
                    <td className="py-2 text-xs">{j.requested_by}</td>
                    <td className="py-2 text-right text-xs text-muted">
                      {new Date(j.requested_at).toLocaleString('pt-BR', { hour12: false })}
                    </td>
                    <td className="py-2">
                      <JobStatus status={j.status} />
                    </td>
                    <td className="py-2 text-right">
                      {j.status === 'done' && j.download_url ? (
                        <a
                          href={apiURL(j.download_url)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-lime-deep dark:text-lime hover:underline text-xs"
                        >
                          <Download className="w-3 h-3" /> Baixar
                        </a>
                      ) : (
                        <span className="text-xs text-muted">—</span>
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
            <h3 className="text-lg font-semibold mb-4 text-ink dark:text-ink inline-flex items-center gap-2">
              <Mail className="w-5 h-5 text-lime-deep" /> Email digest semanal
            </h3>
            <p className="text-sm text-muted dark:text-muted mb-4">
              Relatório semanal por cinema, enviado às segundas 08:00 BRT.
            </p>
            <dl className="grid grid-cols-2 gap-2 text-sm">
              <ScheduleRow k="Destinatários" v="3 endereços" />
              <ScheduleRow k="Próx. envio" v="2026-05-11 08:00" />
              <ScheduleRow k="Último envio" v="2026-05-04 08:00 ✓" />
              <ScheduleRow k="Formato" v="PDF + link CSV" />
            </dl>
            <button className="mt-4 px-4 py-2 rounded-lg bg-surface-2 dark:bg-surface-2 border border-line dark:border-line text-sm font-medium hover:bg-surface-2">
              Gerenciar inscritos
            </button>
          </div>

          <div className="glass rounded-2xl p-6 border border-white/20 dark:border-white/10">
            <h3 className="text-lg font-semibold mb-4 text-ink dark:text-ink inline-flex items-center gap-2">
              <Camera className="w-5 h-5 text-lime-deep" /> Snapshot compartilhável
            </h3>
            <p className="text-sm text-muted dark:text-muted mb-4">
              Gere um link da view atual com filtros aplicados. Snapshots ficam disponíveis por 30 dias.
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                readOnly
                defaultValue="https://acb.brnx.com.br/s/k7d2-9q1c-x"
                className="flex-1 px-3 py-2 rounded-lg bg-surface-2 dark:bg-surface-2 border border-line dark:border-line text-sm font-mono"
              />
              <button className="px-4 py-2 rounded-lg bg-gradient-to-r from-lime to-lime-deep hover:from-lime hover:to-lime-deep text-white text-sm font-medium shadow-md">
                Copiar
              </button>
            </div>
            <p className="mt-3 text-xs text-muted">Expira em 2026-06-05 · visível sem login</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function JobStatus({ status }: { status: ExportJob['status'] }) {
  const map = {
    queued:  { cls: 'bg-surface-2 text-ink-soft dark:text-ink-soft',   label: 'Na fila',  icon: <Loader2 className="w-3 h-3" /> },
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
      <dt className="text-muted dark:text-muted">{k}</dt>
      <dd className="font-medium">{v}</dd>
    </>
  );
}
