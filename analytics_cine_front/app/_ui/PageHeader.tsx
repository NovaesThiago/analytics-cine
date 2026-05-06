import { ReactNode } from 'react';

export function PageHeader({
  index,
  title,
  caption,
  actions,
}: {
  index: string;
  title: string;
  caption?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className="mb-10">
      <div className="flex items-baseline justify-between gap-6 mb-3">
        <span className="font-mono text-[10px] tracking-[0.30em] uppercase text-ink-3">
          § {index}
        </span>
        <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-ink-3 num">
          {new Date()
            .toLocaleDateString('en-GB', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            })
            .toUpperCase()}
        </span>
      </div>

      <div className="flex items-end justify-between gap-8 flex-wrap">
        <div>
          <h1 className="sigil text-[64px] leading-[1.02] tracking-[-0.01em] text-ink">
            {title}
          </h1>
          {caption && (
            <p className="mt-3 max-w-xl text-[13px] leading-relaxed text-ink-2">
              {caption}
            </p>
          )}
        </div>
        {actions && <div className="flex items-center gap-3">{actions}</div>}
      </div>

      <div className="mt-8 hairline" />
    </header>
  );
}
