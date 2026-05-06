import { ReactNode } from 'react';

export function DataTable<T extends { id: string | number }>({
  rows,
  columns,
  emptyLabel = 'no records',
  index = true,
  onRowClick,
}: {
  rows: T[];
  columns: {
    key: string;
    label: string;
    render: (row: T) => ReactNode;
    align?: 'left' | 'right' | 'center';
    width?: string;
    mono?: boolean;
  }[];
  emptyLabel?: string;
  index?: boolean;
  onRowClick?: (row: T) => void;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr>
            {index && (
              <th className="text-left font-mono text-[9.5px] tracking-[0.22em] uppercase text-ink-3 py-2 pr-3 w-10 hairline-b">
                №
              </th>
            )}
            {columns.map((c) => (
              <th
                key={c.key}
                style={{ width: c.width }}
                className={`font-mono text-[9.5px] tracking-[0.22em] uppercase text-ink-3 py-2 px-3 hairline-b ${
                  c.align === 'right' ? 'text-right' : c.align === 'center' ? 'text-center' : 'text-left'
                }`}
              >
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr>
              <td
                colSpan={columns.length + (index ? 1 : 0)}
                className="text-center font-mono text-[10px] tracking-[0.22em] uppercase text-ink-3 py-12"
              >
                — {emptyLabel} —
              </td>
            </tr>
          )}
          {rows.map((row, i) => (
            <tr
              key={row.id}
              className={`hairline-b ${onRowClick ? 'cursor-pointer hover:bg-paper-2/60' : ''} transition-colors`}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
            >
              {index && (
                <td className="font-mono text-[10px] tabular text-ink-3 py-2.5 pr-3 align-top">
                  {String(i + 1).padStart(2, '0')}
                </td>
              )}
              {columns.map((c) => (
                <td
                  key={c.key}
                  className={`py-2.5 px-3 text-[12.5px] align-top ${
                    c.align === 'right' ? 'text-right' : c.align === 'center' ? 'text-center' : 'text-left'
                  } ${c.mono ? 'font-mono text-[11.5px] tabular' : ''}`}
                >
                  {c.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
