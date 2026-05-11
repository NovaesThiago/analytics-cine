// app/Header.tsx
'use client';

import Link from 'next/link';
import { useTheme } from './theme-provider';
import { Sun, Moon, Film, ChevronDown } from 'lucide-react';
import { useEffect, useState } from 'react';

const ANALYTICS_NAV: [string, string][] = [
  ['/', 'Dashboard'],
  ['/conversas', 'Conversas'],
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

  useEffect(() => {
    setMounted(true);
  }, []);

  // Fecha o dropdown ao trocar de tema só pra não ficar fantasma
  useEffect(() => {
    function onEsc(e: KeyboardEvent) {
      if (e.key === 'Escape') setAdminOpen(false);
    }
    if (adminOpen) document.addEventListener('keydown', onEsc);
    return () => document.removeEventListener('keydown', onEsc);
  }, [adminOpen]);

  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-white/80 dark:bg-slate-950/80 border-b border-gray-200/50 dark:border-gray-800/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="p-2 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 group-hover:shadow-lg group-hover:shadow-blue-500/50 transition-all">
              <Film className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400 bg-clip-text text-transparent">
              AnalyticsCine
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

            <span
              className="w-px h-5 bg-gray-300/60 dark:bg-gray-700/60"
              aria-hidden
            />

            <div className="relative">
              <button
                type="button"
                onClick={() => setAdminOpen((v) => !v)}
                className="text-sm text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors font-medium inline-flex items-center gap-1 cursor-pointer"
                aria-haspopup="menu"
                aria-expanded={adminOpen}
              >
                Admin
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${adminOpen ? "rotate-180" : ""}`}
                />
              </button>

              {adminOpen && (
                <>
                  {/* Backdrop transparente: clicar fora fecha o menu */}
                  <button
                    type="button"
                    aria-label="Fechar menu"
                    onClick={() => setAdminOpen(false)}
                    className="fixed inset-0 z-40 cursor-default bg-transparent"
                  />
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-56 z-50 rounded-xl shadow-xl py-2 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700"
                  >
                    {ADMIN_NAV.map(([href, label]) => (
                      <Link
                        key={href}
                        href={href}
                        role="menuitem"
                        onClick={() => setAdminOpen(false)}
                        className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-blue-50 dark:hover:bg-slate-800 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                      >
                        {label}
                      </Link>
                    ))}
                  </div>
                </>
              )}
            </div>
          </nav>

          {/* Theme toggle — sempre renderiza um ícone (Moon como fallback
              durante SSR/antes do mount) e suprime aviso de hidratação. */}
          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-lg bg-white/70 dark:bg-slate-800/70 backdrop-blur border border-gray-200/50 dark:border-gray-700/50 hover:bg-white/90 dark:hover:bg-slate-700/80 transition-all"
            aria-label="Alternar tema"
            suppressHydrationWarning
          >
            <span suppressHydrationWarning>
              {mounted && theme === "dark" ? (
                <Sun className="w-5 h-5 text-amber-400" />
              ) : (
                <Moon className="w-5 h-5 text-slate-700 dark:text-slate-200" />
              )}
            </span>
          </button>
        </div>

        {/* Nav mobile — links em duas linhas abaixo do header */}
        <nav className="md:hidden flex flex-wrap gap-x-4 gap-y-1 pb-3 -mt-1">
          {[...ANALYTICS_NAV, ...ADMIN_NAV].map(([href, label]) => (
            <Link
              key={href}
              href={href}
              className="text-xs text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors font-medium"
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
