'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { authAPI } from '@/analytics-api';
import {
  Clapperboard, Mail, Lock, Loader2, ArrowRight, TrendingUp, Film, ShieldCheck, Eye, EyeOff,
} from 'lucide-react';

type Tab = 'signin' | 'signup' | 'recovery';

export default function LoginPage() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [human, setHuman] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSignIn(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!human) {
      setError('Confirme que você não é um robô.');
      return;
    }
    setLoading(true);
    try {
      await authAPI.login(email, password);
      // Evita open redirect: aceita só caminho interno (rejeita //host e /\host).
      const raw = new URLSearchParams(window.location.search).get('next') || '';
      const safeNext =
        raw.startsWith('/') && !raw.startsWith('//') && !raw.startsWith('/\\')
          ? raw
          : '/dashboard';
      router.push(safeNext);
    } catch (err: unknown) {
      const e2 = err as { response?: { data?: { error?: string } }; message?: string };
      setError(e2.response?.data?.error || e2.message || 'Falha ao entrar.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Painel de marca (esconde no mobile) */}
      <aside className="relative hidden lg:flex flex-col justify-between p-12 overflow-hidden">
        <div
          className="absolute inset-0 -z-10"
          style={{
            background:
              'radial-gradient(40rem 30rem at 20% 10%, rgba(197,245,74,0.16), transparent 60%), radial-gradient(40rem 30rem at 90% 90%, rgba(120,200,40,0.10), transparent 55%)',
          }}
        />
        <Link href="/" className="inline-flex items-center gap-2.5 w-fit">
          <span className="grid place-items-center w-9 h-9 rounded-xl bg-lime text-on-lime">
            <Clapperboard className="w-5 h-5" strokeWidth={2.4} />
          </span>
          <span className="font-display font-extrabold text-lg text-ink">
            Cine<span className="text-lime-deep dark:text-lime">Analytics</span>
          </span>
        </Link>

        <div className="max-w-md">
          <h1 className="font-display text-5xl font-extrabold tracking-tight text-ink leading-[1.05]">
            A bilheteria de <span className="text-lime-deep dark:text-lime italic">dados</span> do seu público.
          </h1>
          <p className="mt-4 text-muted">
            Entre para acompanhar sentimento, tópicos, buzz de filmes e predições — tudo em tempo real.
          </p>

          {/* Cartão ilustrativo com badges flutuantes */}
          <div className="cine-card p-6 mt-10 relative">
            <div className="flex items-center justify-between">
              <span className="pill pill-lime"><TrendingUp className="w-3.5 h-3.5" /> buzz +18,4%</span>
              <span className="pill"><Film className="w-3.5 h-3.5" /> 1.247 sessões</span>
            </div>
            <div className="mt-6 flex items-end gap-1.5 h-24">
              {[40, 62, 48, 80, 56, 92, 70, 100, 84].map((h, i) => (
                <div key={i} className="flex-1 rounded-t-md bg-lime/70" style={{ height: `${h}%` }} />
              ))}
            </div>
            <p className="mt-4 text-xs text-muted font-mono">sentimento médio · últimos 9 dias</p>
          </div>
        </div>

        <p className="text-xs text-muted flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-lime-deep dark:text-lime" />
          Acesso restrito · dados anonimizados (LGPD)
        </p>
      </aside>

      {/* Card de autenticação */}
      <main className="flex items-center justify-center p-6 sm:p-12">
        <div className="cine-card w-full max-w-md p-8">
          {/* Abas */}
          <div className="flex border-b border-line -mx-8 px-8">
            {([['signin', 'Entrar'], ['signup', 'Cadastro'], ['recovery', 'Recuperar']] as [Tab, string][]).map(
              ([key, label]) => (
                <button
                  key={key}
                  onClick={() => { setTab(key); setError(null); }}
                  className={`relative pb-3 px-3 text-sm font-semibold tracking-wide uppercase transition-colors ${
                    tab === key ? 'text-ink' : 'text-muted hover:text-ink-soft'
                  }`}
                >
                  {label}
                  {tab === key && <span className="absolute -bottom-px left-0 right-0 h-0.5 bg-lime rounded-full" />}
                </button>
              ),
            )}
          </div>

          {tab === 'signin' && (
            <form onSubmit={handleSignIn} className="mt-8 space-y-5">
              <h2 className="font-display text-3xl font-extrabold text-ink">Bem-vindo de volta</h2>

              <label className="block">
                <span className="text-xs font-semibold text-muted uppercase tracking-wide">Login / E-mail</span>
                <div className="relative mt-1.5">
                  <Mail className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                    placeholder="voce@cinema.com" className="input-cine !pl-9" autoComplete="username"
                  />
                </div>
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-muted uppercase tracking-wide">Senha</span>
                <div className="relative mt-1.5">
                  <Lock className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'} required value={password} onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••" className="input-cine !pl-9 !pr-9" autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </label>

              <label className="flex items-center gap-3 select-none cursor-pointer rounded-xl border border-line bg-surface-2 px-4 py-3">
                <input
                  type="checkbox" checked={human} onChange={(e) => setHuman(e.target.checked)}
                  className="w-5 h-5 accent-lime"
                />
                <span className="text-sm text-ink-soft">Não sou um robô</span>
                <ShieldCheck className="w-5 h-5 text-muted ml-auto" />
              </label>

              {error && <p className="text-sm text-neg font-medium">{error}</p>}

              <button type="submit" disabled={loading} className="btn-lime w-full !py-3 disabled:opacity-60">
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
                {loading ? 'Entrando…' : 'Entrar'}
              </button>

              <p className="text-center text-xs text-muted">
                Esqueceu a senha?{' '}
                <button type="button" onClick={() => setTab('recovery')} className="text-lime-deep dark:text-lime font-semibold">
                  Recuperar acesso
                </button>
              </p>
            </form>
          )}

          {tab === 'signup' && (
            <div className="mt-8 space-y-4">
              <h2 className="font-display text-3xl font-extrabold text-ink">Cadastro por convite</h2>
              <p className="text-muted text-sm">
                O acesso ao painel é restrito a administradores. Novas contas são criadas pela
                equipe responsável — fale com o administrador do seu cinema para receber um convite.
              </p>
              <button onClick={() => setTab('signin')} className="btn-ghost w-full">Voltar para o login</button>
            </div>
          )}

          {tab === 'recovery' && (
            <div className="mt-8 space-y-4">
              <h2 className="font-display text-3xl font-extrabold text-ink">Recuperar acesso</h2>
              <p className="text-muted text-sm">
                Por segurança, a redefinição de senha é feita pelo administrador do sistema.
                Informe seu e-mail para o time e você receberá uma nova senha temporária.
              </p>
              <label className="block">
                <span className="text-xs font-semibold text-muted uppercase tracking-wide">Seu e-mail</span>
                <input type="email" placeholder="voce@cinema.com" className="input-cine mt-1.5" />
              </label>
              <button onClick={() => setTab('signin')} className="btn-ghost w-full">Voltar para o login</button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
