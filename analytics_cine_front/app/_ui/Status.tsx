export type StatusKind = 'ok' | 'warn' | 'alert' | 'idle';

export function Status({
  kind,
  label,
  blink = false,
}: {
  kind: StatusKind;
  label: string;
  blink?: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.22em] uppercase">
      <span className={`dot dot-${kind} ${blink ? 'blip' : ''}`} />
      <span className="text-ink-2">{label}</span>
    </span>
  );
}

export function Tag({ children, accent = false }: { children: React.ReactNode; accent?: boolean }) {
  return (
    <span
      className={`inline-flex items-center font-mono text-[9.5px] tracking-[0.22em] uppercase border px-2 py-[3px] ${
        accent ? 'border-accent text-accent' : 'border-rule text-ink-2'
      }`}
    >
      {children}
    </span>
  );
}
