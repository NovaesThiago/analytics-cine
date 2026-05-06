// app/theme-provider.tsx
'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';

type Theme = 'light' | 'dark';

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

function readInitialTheme(): Theme {
  if (typeof window === 'undefined') return 'light';
  try {
    const saved = localStorage.getItem('theme');
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    /* ignora */
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  // Começa como 'light' no SSR (sem acesso a window/localStorage); o
  // primeiro useEffect já alinha com o estado real do cliente.
  const [theme, setTheme] = useState<Theme>('light');

  useEffect(() => {
    setTheme(readInitialTheme());
  }, []);

  // Sempre que o tema mudar, aplica a classe no <html> e persiste.
  useEffect(() => {
    const html = document.documentElement;
    if (theme === 'dark') {
      html.classList.add('dark');
    } else {
      html.classList.remove('dark');
    }
    try {
      localStorage.setItem('theme', theme);
    } catch {
      /* ignora */
    }
  }, [theme]);

  // Functional setState — não depende de closure sobre `theme`.
  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = (): ThemeContextType => {
  const ctx = useContext(ThemeContext);
  // Defensivo: se algum componente foi montado fora do provider, devolve
  // um par estável em vez de derrubar a árvore com `throw`.
  if (!ctx) return { theme: 'light', toggleTheme: () => {} };
  return ctx;
};
