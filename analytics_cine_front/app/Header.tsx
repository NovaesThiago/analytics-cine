// app/Header.tsx
'use client';

import Link from 'next/link';
import { useTheme } from './theme-provider';
import { Sun, Moon, Film, ChevronDown } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

const ANALYTICS_NAV: [string, string][] = [
  ['/', 'Dashboard'],
  ['/sentiment', 'Sentimento'],
  ['/topics', 'Tópicos'],
  ['/movies', 'Filmes'],
  ['/predictions', 'Predições'],
  ['/search', 'Busca'],
];

const ADMIN_NAV: [string, string][] = [
  ['/health', 'Saúde & NLP'],
  ['/moderation', 'Moderação'],
  ['/cinemas', 'Cinemas'],
  ['/users', 'Usuários'],
  ['/audit', 'Audit log'],
  ['/config', 'Configuração'],
  ['/exports', 'Exports'],
];

export function Header() {
  const { theme, toggleTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const adminRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (adminRef.current && !adminRef.current.contains(e.target as Node)) {
        setAdminOpen(false);
      }
    }
    if (adminOpen) document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [adminOpen]);

  // Evita erro de hidratação
  if (!mounted) {
    return (
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-white/80 dark:bg-slate-950/80 border-b border-gray-200/50 dark:border-gray-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2 group">
              <div className="p-2 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600">
                <Film className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-lg bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400 bg-clip-text text-transparent">
                CineAnalytics
              </span>
            </div>
            <div className="w-10"></div>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-white/80 dark:bg-slate-950/80 border-b border-gray-200/50 dark:border-gray-800/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="p-2 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 group-hover:shadow-lg group-hover:shadow-blue-500/50 transition-all">
              <Film className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400 bg-clip-text text-transparent">
              CineAnalytics
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-5">
            {ANALYTICS_NAV.map(([href, label]) => (
              <Link
                key={href}
                href={href}
                className="text-sm text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors font-medium"
              >
                {label}
              </Link>
            ))}

            <span className="w-px h-5 bg-gray-300/60 dark:bg-gray-700/60" aria-hidden />

            <div className="relative" ref={adminRef}>
              <button
                onClick={() => setAdminOpen((v) => !v)}
                className="text-sm text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors font-medium inline-flex items-center gap-1"
              >
                Admin
                <ChevronDown className={`w-4 h-4 transition-transform ${adminOpen ? 'rotate-180' : ''}`} />
              </button>

              {adminOpen && (
                <div className="absolute right-0 mt-2 w-56 glass rounded-xl border border-white/20 dark:border-white/10 shadow-xl py-2">
                  {ADMIN_NAV.map(([href, label]) => (
                    <Link
                      key={href}
                      href={href}
                      onClick={() => setAdminOpen(false)}
                      className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-white/40 dark:hover:bg-white/5 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                    >
                      {label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </nav>

          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg glass hover:shadow-glass-light dark:hover:shadow-glass-dark transition-all"
            aria-label="Toggle theme"
          >
            {theme === 'light' ? (
              <Moon className="w-5 h-5 text-gray-700" />
            ) : (
              <Sun className="w-5 h-5 text-gray-300" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
