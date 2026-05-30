// app/Header.tsx
'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useTheme } from '../theme-provider';
import { Sun, Moon, Clapperboard, ChevronDown, LogOut } from 'lucide-react';
import { useEffect, useState } from 'react';
import { authAPI } from '@/analytics-api';

const ANALYTICS_NAV: [string, string][] = [
  ['/dashboard', 'Dashboard'],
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
  const pathname = usePathname();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);

  async function handleLogout() {
    try {
      await authAPI.logout();
    } finally {
      router.push('/login');
    }
  }

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    function onEsc(e: KeyboardEvent) {
      if (e.key === 'Escape') setAdminOpen(false);
    }
    if (adminOpen) document.addEventListener('keydown', onEsc);
    return () => document.removeEventListener('keydown', onEsc);
  }, [adminOpen]);

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);
  const adminActive = ADMIN_NAV.some(([href]) => isActive(href));

  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-bg/80 border-b border-line">
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/dashboard" className="flex items-center gap-2.5 group">
            <span className="grid place-items-center w-9 h-9 rounded-xl bg-lime text-on-lime shadow-[0_8px_20px_-8px_rgba(197,245,74,0.8)] group-hover:rotate-[-6deg] transition-transform">
              <Clapperboard className="w-5 h-5" strokeWidth={2.4} />
            </span>
            <span className="font-display font-extrabold text-lg tracking-tight text-ink leading-none">
              Cine<span className="text-lime-deep dark:text-lime">Analytics</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {ANALYTICS_NAV.map(([href, label]) => (
              <Link
                key={href}
                href={href}
                aria-current={isActive(href) ? 'page' : undefined}
                className={`px-3 py-1.5 rounded-full text-sm font-semibold transition-colors ${
                  isActive(href)
                    ? 'bg-lime text-on-lime'
                    : 'text-muted hover:text-ink hover:bg-surface-2'
                }`}
              >
                {label}
              </Link>
            ))}

            <span className="w-px h-5 bg-line-strong mx-1.5" aria-hidden />

            <div className="relative">
              <button
                type="button"
                onClick={() => setAdminOpen((v) => !v)}
                className={`px-3 py-1.5 rounded-full text-sm font-semibold transition-colors inline-flex items-center gap-1 cursor-pointer ${
                  adminActive
                    ? 'bg-lime text-on-lime'
                    : 'text-muted hover:text-ink hover:bg-surface-2'
                }`}
                aria-haspopup="menu"
                aria-expanded={adminOpen}
              >
                Admin
                <ChevronDown className={`w-4 h-4 transition-transform ${adminOpen ? 'rotate-180' : ''}`} />
              </button>

              {adminOpen && (
                <>
                  <button
                    type="button"
                    aria-label="Fechar menu"
                    onClick={() => setAdminOpen(false)}
                    className="fixed inset-0 z-40 cursor-default bg-transparent"
                  />
                  <div
                    role="menu"
                    className="cine-card absolute right-0 mt-2 w-56 z-50 p-1.5 !rounded-2xl"
                  >
                    {ADMIN_NAV.map(([href, label]) => (
                      <Link
                        key={href}
                        href={href}
                        role="menuitem"
                        onClick={() => setAdminOpen(false)}
                        className={`block px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                          isActive(href)
                            ? 'bg-lime text-on-lime'
                            : 'text-ink-soft hover:bg-surface-2 hover:text-ink'
                        }`}
                      >
                        {label}
                      </Link>
                    ))}
                  </div>
                </>
              )}
            </div>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              className="grid place-items-center w-9 h-9 rounded-xl bg-surface-2 border border-line hover:border-line-strong transition-colors"
              aria-label="Alternar tema"
              suppressHydrationWarning
            >
              <span suppressHydrationWarning>
                {mounted && theme === 'dark' ? (
                  <Sun className="w-5 h-5 text-lime" />
                ) : (
                  <Moon className="w-5 h-5 text-ink-soft" />
                )}
              </span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="grid place-items-center w-9 h-9 rounded-xl bg-surface-2 border border-line hover:border-line-strong hover:text-neg transition-colors text-ink-soft"
              aria-label="Sair"
              title="Sair"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Nav mobile — pílulas roláveis */}
        <nav className="md:hidden flex gap-2 pb-3 -mt-0.5 overflow-x-auto">
          {[...ANALYTICS_NAV, ...ADMIN_NAV].map(([href, label]) => (
            <Link
              key={href}
              href={href}
              aria-current={isActive(href) ? 'page' : undefined}
              className={`whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                isActive(href)
                  ? 'bg-lime text-on-lime'
                  : 'text-muted bg-surface-2 hover:text-ink'
              }`}
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
