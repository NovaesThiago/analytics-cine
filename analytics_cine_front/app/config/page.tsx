'use client';

import { useEffect, useState } from 'react';
import { analyticsAPI, AIConfig } from '@/analytics-api';
import { PageHeader } from '../_ui/PageHeader';
import { Plate } from '../_ui/Plate';
import { Status, Tag } from '../_ui/Status';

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
    <div>
      <PageHeader
        index="13 · config"
        title="AI parameters."
        caption="Thresholds do classificador, modelo ativo, taxonomia. Mudanças aqui afetam todas as anotações futuras."
        actions={
          <div className="flex items-center gap-3">
            {dirty && <Tag accent>unsaved</Tag>}
            {savedAt && !dirty && (
              <Tag>saved · {savedAt.toLocaleTimeString('pt-BR', { hour12: false })}</Tag>
            )}
            <button className="btn" onClick={() => draft && setDraft(cfg)} disabled={!dirty}>
              revert
            </button>
            <button
              className="btn btn-accent"
              onClick={save}
              disabled={!dirty || saving}
            >
              {saving ? 'saving…' : 'apply'}
            </button>
          </div>
        }
      />

      {loading || !draft ? (
        <div className="py-20 text-center font-mono text-[10px] tracking-[0.22em] uppercase text-ink-3">
          — loading —
        </div>
      ) : (
        <div className="space-y-6">
          {/* Thresholds */}
          <Plate title="thresholds" index="K·01" meta="ranges">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
              <Slider
                label="sentiment · neg threshold"
                hint="abaixo deste valor, NEG"
                min={-1}
                max={0}
                step={0.01}
                value={draft.sentiment_threshold_neg}
                onChange={(v) => update('sentiment_threshold_neg', v)}
                tone="alert"
              />
              <Slider
                label="sentiment · pos threshold"
                hint="acima deste valor, POS"
                min={0}
                max={1}
                step={0.01}
                value={draft.sentiment_threshold_pos}
                onChange={(v) => update('sentiment_threshold_pos', v)}
                tone="ok"
              />
              <Slider
                label="intent · min confidence"
                hint="rejeita classificações abaixo"
                min={0}
                max={1}
                step={0.01}
                value={draft.intent_min_confidence}
                onChange={(v) => update('intent_min_confidence', v)}
              />
              <Slider
                label="topic · min count"
                hint="tópicos abaixo são agrupados em 'outros'"
                min={1}
                max={50}
                step={1}
                value={draft.topic_min_count}
                onChange={(v) => update('topic_min_count', v)}
                integer
              />
            </div>
          </Plate>

          {/* Model selection */}
          <Plate title="active model" index="K·02">
            <div className="grid gap-2">
              {draft.candidate_models.map((m) => {
                const active = draft.active_model === m;
                return (
                  <button
                    key={m}
                    onClick={() => update('active_model', m)}
                    className={`flex items-baseline justify-between gap-4 border px-4 py-3 transition-colors text-left ${
                      active ? 'border-accent bg-paper-2/60' : 'border-rule hover:bg-paper-2/40'
                    }`}
                  >
                    <div className="flex items-baseline gap-3">
                      <span className={`font-mono text-[10px] tracking-[0.22em] uppercase ${active ? 'text-accent' : 'text-ink-3'}`}>
                        {active ? '● active' : '○ candidate'}
                      </span>
                      <span className="font-mono text-[12px] text-ink">{m}</span>
                    </div>
                    <span className="font-mono text-[10px] tabular text-ink-3">
                      embed · {draft.embed_dim} dim
                    </span>
                  </button>
                );
              })}
            </div>
          </Plate>

          {/* Stopwords */}
          <Plate title="stopwords · pt-br" index="K·03" meta={`${draft.stopwords.length} terms`}>
            <div className="flex flex-wrap gap-1.5">
              {draft.stopwords.map((w, i) => (
                <span
                  key={`${w}-${i}`}
                  className="inline-flex items-baseline gap-1.5 font-mono text-[11px] border border-rule px-2 py-1 group"
                >
                  <span>{w}</span>
                  <button
                    onClick={() =>
                      update(
                        'stopwords',
                        draft.stopwords.filter((_, j) => j !== i),
                      )
                    }
                    className="text-ink-3 group-hover:text-alert text-[12px] leading-none"
                    aria-label={`remove ${w}`}
                  >
                    ×
                  </button>
                </span>
              ))}
              <input
                type="text"
                placeholder="add term…"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && e.currentTarget.value.trim()) {
                    update('stopwords', [...draft.stopwords, e.currentTarget.value.trim()]);
                    e.currentTarget.value = '';
                  }
                }}
                className="!border-b !border-rule-strong !w-32"
              />
            </div>
          </Plate>

          {/* Prompt */}
          <Plate title="classifier · prompt" index="K·04" meta="system message">
            <textarea
              value={draft.prompt_classifier}
              onChange={(e) => update('prompt_classifier', e.target.value)}
              rows={8}
              className="w-full font-mono text-[12px] leading-relaxed border border-rule p-4 bg-paper-2/40 resize-y"
            />
            <div className="mt-2 font-mono text-[10px] tracking-[0.18em] uppercase text-ink-3">
              {draft.prompt_classifier.length} chars · ~{Math.ceil(draft.prompt_classifier.length / 4)} tokens
            </div>
          </Plate>

          {/* Recompute */}
          <div className="border-y border-rule py-4 flex items-center gap-6">
            <Status kind="warn" label="apply requires worker restart" />
            <span className="font-mono text-[10.5px] text-ink-3">
              · backfill anotações para janela atual: <span className="text-ink">~12min</span> ·
              estimado <span className="text-ink">$1.40 voyage</span>
            </span>
            <button className="ml-auto btn">re-anotar últimas 24h</button>
          </div>
        </div>
      )}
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
  tone?: 'alert' | 'ok';
  integer?: boolean;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  const color =
    tone === 'alert' ? 'var(--color-alert)' : tone === 'ok' ? 'var(--color-ok)' : 'var(--color-ink)';

  return (
    <div>
      <div className="flex items-baseline justify-between mb-1.5">
        <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-ink-3">{label}</span>
        <span className="font-mono text-[12px] tabular text-ink num">
          {integer ? value : value.toFixed(2)}
        </span>
      </div>
      <div className="relative h-[28px] flex items-center">
        <div className="relative w-full h-[3px] bg-rule">
          <div
            className="absolute inset-y-0 left-0"
            style={{ width: `${pct}%`, backgroundColor: color }}
          />
          <div
            className="absolute top-1/2 -translate-y-1/2 w-2.5 h-2.5 border bg-paper"
            style={{
              left: `calc(${pct}% - 5px)`,
              borderColor: color,
            }}
          />
        </div>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="absolute inset-0 opacity-0 cursor-pointer"
        />
      </div>
      <div className="flex items-baseline justify-between font-mono text-[9.5px] tabular text-ink-3 mt-1">
        <span>{integer ? min : min.toFixed(2)}</span>
        {hint && <span className="text-ink-3 normal-case tracking-normal">{hint}</span>}
        <span>{integer ? max : max.toFixed(2)}</span>
      </div>
    </div>
  );
}
