import { ReactNode } from 'react';

export function Plate({
  title,
  index,
  meta,
  children,
  variant = 'paper',
  corners = false,
  className = '',
  bodyClassName = '',
  action,
}: {
  title?: string;
  index?: string;
  meta?: ReactNode;
  children: ReactNode;
  variant?: 'paper' | 'paper-2' | 'transparent';
  corners?: boolean;
  className?: string;
  bodyClassName?: string;
  action?: ReactNode;
}) {
  const bg =
    variant === 'paper-2'
      ? 'bg-paper-2'
      : variant === 'transparent'
        ? 'bg-transparent'
        : 'bg-paper';
  return (
    <section
      className={`relative border border-rule ${bg} ${corners ? 'plate-corners' : ''} ${className}`}
    >
      {(title || meta || action) && (
        <header className="flex items-baseline justify-between gap-4 px-5 py-3 hairline-b">
          <div className="flex items-baseline gap-3 min-w-0">
            {index && (
              <span className="font-mono text-[10px] tracking-[0.22em] text-ink-3 uppercase">
                §{index}
              </span>
            )}
            {title && (
              <h3 className="font-mono text-[11px] tracking-[0.22em] uppercase text-ink truncate">
                {title}
              </h3>
            )}
          </div>
          <div className="flex items-center gap-3">
            {meta && (
              <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-ink-3">
                {meta}
              </span>
            )}
            {action}
          </div>
        </header>
      )}
      <div className={bodyClassName || 'p-5'}>{children}</div>
    </section>
  );
}
