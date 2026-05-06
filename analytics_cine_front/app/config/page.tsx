'use client';

import { useEffect, useState } from 'react';
import { analyticsAPI, AIConfig } from '@/analytics-api';
import { AlertTriangle, Sliders, Brain, FileText, Tag, RotateCcw, Save } from 'lucide-react';

export default function ConfigPage() {
  const [cfg, setCfg] = useState<AIConfig | null>(null);
  const [draft, setDraft] = useState<AIConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<Date | null>(null);

  useEffect(() => {
    setLoading(true);
    analyticsAPI.getAIConfig().then((c) => {
      setCfg(c);
      setDraft(c);
      setLoading(false);
    });
  }, []);

  const dirty = !!cfg && !!draft && JSON.stringify(cfg) !== JSON.stringify(draft);

  async function save() {
    if (!draft) return;
    setSaving(true);
    await analyticsAPI.saveAIConfig(draft);
    setCfg(draft);
    setSavedAt(new Date());
    setSaving(false);
  }

  function update<K extends keyof AIConfig>(k: K, v: AIConfig[K]) {
    if (!draft) return;
    setDraft({ ...draft, [k]: v });
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50 dark:from-slate-950 dark:via-slate-900 dark:to-purple-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400 bg-clip-text text-transparent mb-2">
              Configuração da IA
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Thresholds do classificador, modelo ativo e taxonomia. Mudanças aqui afetam todas as anotações futuras.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {dirty && (
              <span className="text-xs px-2 py-1 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-300">
                Alterações não salvas
              </span>
            )}
            {savedAt && !dirty && (
              <span className="text-xs px-2 py-1 rounded-full bg-emerald-500/20 text-emerald-700 dark:text-emerald-300">
                Salvo às {savedAt.toLocaleTimeString('pt-BR', { hour12: false })}
              </span>
            )}
            <button
              onClick={() => draft && setDraft(cfg)}
              disabled={!dirty}
              className="px-4 py-2 rounded-lg bg-white/50 dark:bg-slate-800/50 border border-gray-300 dark:border-gray-600 text-sm font-medium hover:bg-white/70 disabled:opacity-50 inline-flex items-center gap-2"
            >
              <RotateCcw className="w-4 h-4" /> Reverter
            </button>
            <button
              onClick={save}
              disabled={!dirty || saving}
              className="px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white rounded-lg font-medium transition-all shadow-lg disabled:opacity-50 inline-flex items-center gap-2"
            >
              <Save className="w-4 h-4" /> {saving ? 'Salvando…' : 'Aplicar'}
            </button>
          </div>
        </div>

        {loading || !draft ? (
          <div className="text-gray-400 text-sm py-20 text-center">Carregando…</div>
        ) : (
          <>
            {/* Thresholds */}
            <Section icon={Sliders} title="Thresholds">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
                <Slider
                  label="Sentimento — limiar negativo"
                  hint="Abaixo deste valor, NEG"
                  min={-1}
                  max={0}
                  step={0.01}
                  value={draft.sentiment_threshold_neg}
                  onChange={(v) => update('sentiment_threshold_neg', v)}
                  tone="rose"
                />
                <Slider
                  label="Sentimento — limiar positivo"
                  hint="Acima deste valor, POS"
                  min={0}
                  max={1}
                  step={0.01}
                  value={draft.sentiment_threshold_pos}
                  onChange={(v) => update('sentiment_threshold_pos', v)}
                  tone="emerald"
                />
                <Slider
                  label="Intent — confiança mínima"
                  hint="Rejeita classificações abaixo"
                  min={0}
                  max={1}
                  step={0.01}
                  value={draft.intent_min_confidence}
                  onChange={(v) => update('intent_min_confidence', v)}
                />
                <Slider
                  label="Tópicos — contagem mínima"
                  hint="Tópicos abaixo são agrupados em 'outros'"
                  min={1}
                  max={50}
                  step={1}
                  value={draft.topic_min_count}
                  onChange={(v) => update('topic_min_count', v)}
                  integer
                />
              </div>
            </Section>

            {/* Active model */}
            <Section icon={Brain} title="Modelo ativo">
              <div className="space-y-2">
                {draft.candidate_models.map((m) => {
                  const active = draft.active_model === m;
                  return (
                    <button
                      key={m}
                      onClick={() => update('active_model', m)}
                      className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all text-left ${
                        active
                          ? 'bg-gradient-to-r from-blue-500/10 to-purple-500/10 border-blue-500/40 shadow-md'
                          : 'bg-white/20 dark:bg-white/5 border-white/10 hover:bg-white/30 dark:hover:bg-white/10'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`w-3 h-3 rounded-full ${
                            active ? 'bg-gradient-to-r from-blue-500 to-purple-500' : 'bg-gray-400/40'
                          }`}
                        />
                        <span className="font-medium">{m}</span>
                      </div>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        embed · {draft.embed_dim} dim
                      </span>
                    </button>
                  );
                })}
              </div>
            </Section>

            {/* Stopwords */}
            <Section icon={Tag} title="Stopwords pt-BR">
              <div className="flex flex-wrap gap-2">
                {draft.stopwords.map((w, i) => (
                  <span
                    key={`${w}-${i}`}
                    className="inline-flex items-center gap-1.5 text-sm px-3 py-1 rounded-full bg-white/30 dark:bg-white/5 border border-white/10"
                  >
                    {w}
                    <button
                      onClick={() =>
                        update(
                          'stopwords',
                          draft.stopwords.filter((_, j) => j !== i),
                        )
                      }
                      className="text-gray-400 hover:text-rose-500 leading-none"
                      aria-label={`remover ${w}`}
                    >
                      ×
                    </button>
                  </span>
                ))}
                <input
                  type="text"
                  placeholder="Adicionar termo + Enter"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && e.currentTarget.value.trim()) {
                      update('stopwords', [...draft.stopwords, e.currentTarget.value.trim()]);
                      e.currentTarget.value = '';
                    }
                  }}
                  className="px-3 py-1 rounded-full bg-white/50 dark:bg-slate-800/50 border border-gray-300 dark:border-gray-600 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </Section>

            {/* Prompt */}
            <Section icon={FileText} title="Prompt do classificador">
              <textarea
                value={draft.prompt_classifier}
                onChange={(e) => update('prompt_classifier', e.target.value)}
                rows={8}
                className="w-full px-4 py-3 rounded-lg bg-white/50 dark:bg-slate-800/50 border border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm resize-y"
              />
              <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                {draft.prompt_classifier.length} chars · ~{Math.ceil(draft.prompt_classifier.length / 4)} tokens
              </div>
            </Section>

            {/* Recompute */}
            <div className="glass rounded-2xl p-4 border border-amber-500/20 bg-amber-50/30 dark:bg-amber-950/10 flex flex-wrap items-center gap-4">
              <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
              <span className="text-sm text-gray-700 dark:text-gray-300 flex-1 min-w-[260px]">
                Aplicar requer reinicialização do worker. Backfill das últimas 24h: ~12min, custo estimado $1.40 (Voyage).
              </span>
              <button className="px-4 py-2 rounded-lg bg-white/50 dark:bg-slate-800/50 border border-gray-300 dark:border-gray-600 text-sm font-medium hover:bg-white/70">
                Re-anotar últimas 24h
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function Section({
  icon: Icon,
  title,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="glass rounded-2xl p-6 border border-white/20 dark:border-white/10">
      <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white inline-flex items-center gap-2">
        <Icon className="w-5 h-5 text-blue-500" />
        {title}
      </h3>
      {children}
    </div>
  );
}

function Slider({
  label,
  hint,
  min,
  max,
  step,
  value,
  onChange,
  tone,
  integer,
}: {
  label: string;
  hint?: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (v: number) => void;
  tone?: 'rose' | 'emerald';
  integer?: boolean;
}) {
  const accent =
    tone === 'rose' ? 'accent-rose-500' : tone === 'emerald' ? 'accent-emerald-500' : 'accent-blue-500';
  return (
    <div>
      <div className="flex items-baseline justify-between mb-2">
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</span>
        <span className="text-sm font-mono font-semibold">{integer ? value : value.toFixed(2)}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className={`w-full ${accent}`}
      />
      <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
        <span>{integer ? min : min.toFixed(2)}</span>
        {hint && <span className="italic">{hint}</span>}
        <span>{integer ? max : max.toFixed(2)}</span>
      </div>
    </div>
  );
}
