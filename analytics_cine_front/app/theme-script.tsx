// app/theme-script.tsx
'use client';

import { useEffect } from 'react';

export function ThemeScript() {
  useEffect(() => {
    // Garante que o tema é aplicado antes da renderização
    const theme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const isDark = theme === 'dark' || (!theme && prefersDark);
    
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  return null;
}