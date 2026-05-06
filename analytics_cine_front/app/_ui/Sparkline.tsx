'use client';

export function Sparkline({
  data,
  height = 24,
  color = 'var(--color-ink)',
  strokeWidth = 1,
  fill = false,
}: {
  data: number[];
  height?: number;
  color?: string;
  strokeWidth?: number;
  fill?: boolean;
}) {
  if (!data.length) return null;
  const w = 100;
  const h = height;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;
  const dx = w / (data.length - 1 || 1);
  const points = data.map((v, i) => {
    const x = i * dx;
    const y = h - ((v - min) / span) * (h - 2) - 1;
    return [x, y] as const;
  });
  const d = points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(2)},${y.toFixed(2)}`).join(' ');
  const area = `${d} L${w},${h} L0,${h} Z`;

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio="none"
      width="100%"
      height={h}
      style={{ display: 'block' }}
    >
      {fill && <path d={area} fill={color} opacity={0.12} />}
      <path d={d} fill="none" stroke={color} strokeWidth={strokeWidth} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
