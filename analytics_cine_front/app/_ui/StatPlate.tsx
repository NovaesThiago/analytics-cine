import { ReactNode } from 'react';

export function StatPlate({
  label,
  index,
  value,
  unit,
  delta,
  sparkline,
  meta,
}: {
  label: string;
  index?: string;
  value: ReactNode;
  unit?: string;
  delta?: { value: string; direction?: 'up' | 'down' | 'flat' };
  sparkline?: ReactNode;
  meta?: ReactNode;
}) {
  const dir = delta?.direction ?? 'flat';
  const arrow = dir === 'up' ? '↑' : dir === 'down' ? '↓' : '→';
  const deltaColor =
    dir === 'up'
      ? 'text-ok'
      : dir === 'down'
        ? 'text-alert'
        : 'text-ink-3';

  return (
    <div className="relative border border-rule bg-paper p-5 flex flex-col gap-4 min-h-[148px]">
      <div className="flex items-baseline justify-between">
        <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-ink-3">
          {label}
        </span>
        {index && (
          <span className="font-mono text-[10px] text-ink-3 num">{index}</span>
        )}
      </div>

      <div className="flex items-end gap-2">
        <span className="sigil text-[44px] leading-none text-ink num">
          {value}
        </span>
        {unit && (
          <span className="font-mono text-[11px] tracking-[0.2em] uppercase text-ink-3 mb-2">
            {unit}
          </span>
        )}
      </div>

      <div className="mt-auto flex items-end justify-between gap-4">
        {delta ? (
          <span className={`font-mono text-[11px] tracking-[0.04em] tabular ${deltaColor}`}>
            {arrow} {delta.value}
          </span>
        ) : (
          <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-ink-3">
            {meta || '—'}
          </span>
        )}
        {sparkline && <div className="flex-1 max-w-[140px]">{sparkline}</div>}
      </div>
    </div>
  );
}
