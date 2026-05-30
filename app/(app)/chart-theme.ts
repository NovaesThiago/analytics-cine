// app/chart-theme.ts
// Paleta única dos gráficos (Recharts não lê CSS vars, então centralizamos aqui).
// Tudo na família verde-lima → floresta, para coesão cinematográfica.

export const CHART = {
  lime: '#c5f54a',
  limeSoft: '#bef264',
  forest: '#4d7c0f',
  deep: '#365314',
  grid: 'rgba(152, 160, 136, 0.16)',
  axis: 'rgba(152, 160, 136, 0.75)',
};

// Escala categórica monocromática (distribuições, pizzas, top-N)
export const CATEGORICAL = [
  '#c5f54a', '#a3d93a', '#86c232', '#65a30d',
  '#4d7c0f', '#3f6212', '#bef264', '#d9f99d',
  '#84cc16', '#2f4a12',
];

// Cores semânticas de sentimento
export const SENTIMENT: Record<string, string> = {
  positivo: '#86c232',
  neutro: '#98a088',
  negativo: '#ff6b5e',
};

// Estilo do tooltip — escuro com borda lima em ambos os temas (intencional)
export const TOOLTIP_STYLE = {
  backgroundColor: '#0e100a',
  border: '1px solid rgba(197, 245, 74, 0.30)',
  borderRadius: '12px',
  boxShadow: '0 18px 40px -20px rgba(0,0,0,0.6)',
  color: '#edf2e2',
};

export const TOOLTIP_LABEL_STYLE = { color: '#edf2e2', fontWeight: 600 };
export const TOOLTIP_ITEM_STYLE = { color: '#c5f54a' };
