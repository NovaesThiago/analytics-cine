import Link from 'next/link';
import {
  Clapperboard, Film, Ticket, MessageSquare, Smile, Hash, TrendingUp,
  Search, ShieldCheck, ArrowRight, BarChart3, Sparkles, Gauge, Bot,
} from 'lucide-react';

const FEATURES = [
  { icon: MessageSquare, title: 'Coleta no Telegram', desc: 'Monitora grupos de cinema autorizados e registra cada mensagem de forma anonimizada.' },
  { icon: Smile, title: 'Análise de sentimento', desc: 'Cada mensagem recebe score e rótulo (positivo/neutro/negativo) via LLM.' },
  { icon: Hash, title: 'Tópicos & tendências', desc: 'Assuntos recorrentes em snake_case e tópicos emergentes por z-score.' },
  { icon: Film, title: 'Buzz de filmes', desc: 'Resolve menções a filmes e mede volume e aceitação ao longo do tempo.' },
  { icon: TrendingUp, title: 'Predições (Prophet)', desc: 'Forecast de volume e sentimento 14 dias à frente, por cinema.' },
  { icon: Search, title: 'Busca semântica', desc: 'Encontre mensagens por significado com embeddings vetoriais (pgvector).' },
  { icon: Bot, title: 'Moderação automática', desc: 'Fila de moderação alimentada por sinais reais — sentimento extremo, spam e palavras sinalizadas.' },
  { icon: ShieldCheck, title: 'Privacidade (LGPD)', desc: 'Identificadores anonimizados por hash na origem. Nada de PII em texto plano.' },
];

const STEPS = [
  { n: '01', icon: MessageSquare, title: 'Coleta', desc: 'O bot captura mensagens dos grupos e anonimiza o autor.' },
  { n: '02', icon: Sparkles, title: 'NLP', desc: 'O worker classifica sentimento, intenção, tópicos e gera embeddings.' },
  { n: '03', icon: Gauge, title: 'API', desc: 'A API Go serve métricas, predições e busca vetorial.' },
  { n: '04', icon: BarChart3, title: 'Painel', desc: 'O dashboard transforma tudo em insights acionáveis em tempo real.' },
];

export default function Landing() {
  return (
    <div className="min-h-screen">
      {/* Nav */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-bg/70 border-b border-line">
        <nav className="w-full px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="grid place-items-center w-9 h-9 rounded-xl bg-lime text-on-lime">
              <Clapperboard className="w-5 h-5" strokeWidth={2.4} />
            </span>
            <span className="font-display font-extrabold text-lg text-ink">
              Cine<span className="text-lime-deep dark:text-lime">Analytics</span>
            </span>
          </Link>
          <div className="hidden md:flex items-center gap-7 text-sm font-semibold text-muted">
            <a href="#recursos" className="hover:text-ink transition-colors">Recursos</a>
            <a href="#como-funciona" className="hover:text-ink transition-colors">Como funciona</a>
            <a href="#privacidade" className="hover:text-ink transition-colors">Privacidade</a>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/login" className="btn-ghost !py-2 !px-4 text-sm">Entrar</Link>
            <Link href="/login" className="btn-lime !py-2 !px-4 text-sm">Acessar painel</Link>
          </div>
        </nav>
      </header>

      {/* Faixa de destaque (lima) */}
      <div className="bg-lime text-on-lime">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-2.5 text-center text-sm font-semibold">
          O painel de inteligência para comunidades de cinema no Telegram — coleta, NLP e predições num só lugar.
        </div>
      </div>

      {/* Hero */}
      <section className="w-full px-4 sm:px-6 lg:px-8 py-16 lg:py-24 grid lg:grid-cols-2 gap-12 items-center">
        <div className="animate-rise">
          <span className="pill mb-5"><Sparkles className="w-3.5 h-3.5 text-lime-deep dark:text-lime" /> inteligência de público em tempo real</span>
          <h1 className="font-display text-5xl sm:text-6xl font-extrabold tracking-tight text-ink leading-[1.03]">
            Uma forma mais <span className="text-lime-deep dark:text-lime italic">inteligente</span> de entender seu público de cinema.
          </h1>
          <p className="mt-6 text-lg text-muted max-w-xl">
            Colete conversas dos seus grupos, meça sentimento e tendências, descubra o buzz dos
            filmes e antecipe o movimento — com privacidade por padrão.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/login" className="btn-lime !py-3 !px-6">
              Começar agora <ArrowRight className="w-4 h-4" />
            </Link>
            <a href="#como-funciona" className="btn-ghost !py-3 !px-6">Ver como funciona</a>
          </div>
          <p className="mt-5 text-sm text-muted flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-lime-deep dark:text-lime" /> Dados anonimizados em conformidade com a LGPD
          </p>
        </div>

        {/* Mockup de painel */}
        <div className="animate-rise" style={{ animationDelay: '120ms' }}>
          <div className="cine-card p-6 relative">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Ticket className="w-5 h-5 text-lime-deep dark:text-lime" />
                <span className="font-display font-bold text-ink">Overview</span>
              </div>
              <span className="pill pill-lime"><span className="w-1.5 h-1.5 rounded-full bg-on-lime animate-pulse" /> ao vivo</span>
            </div>

            <div className="grid grid-cols-3 gap-3 mt-5">
              <div className="cine-card-lime p-4">
                <p className="text-xs font-semibold text-on-lime/70">Mensagens</p>
                <p className="font-display text-2xl font-extrabold text-on-lime tabular-nums">48.217</p>
              </div>
              <div className="rounded-2xl bg-surface-2 border border-line p-4">
                <p className="text-xs font-semibold text-muted">Cinemas</p>
                <p className="font-display text-2xl font-extrabold text-ink tabular-nums">45</p>
              </div>
              <div className="rounded-2xl bg-surface-2 border border-line p-4">
                <p className="text-xs font-semibold text-muted">Usuários</p>
                <p className="font-display text-2xl font-extrabold text-ink tabular-nums">8.9k</p>
              </div>
            </div>

            <div className="mt-5 rounded-2xl bg-surface-2 border border-line p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-muted">Tendência diária</span>
                <span className="text-xs font-mono text-lime-deep dark:text-lime">▲ 12%</span>
              </div>
              <div className="flex items-end gap-1.5 h-28">
                {[38, 52, 44, 66, 58, 80, 62, 92, 74, 100, 86, 70].map((h, i) => (
                  <div key={i} className="flex-1 rounded-t-md bg-lime/70" style={{ height: `${h}%` }} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats / capacidades */}
      <section className="w-full px-4 sm:px-6 lg:px-8 py-6">
        <div className="cine-card grid grid-cols-2 md:grid-cols-4 divide-x divide-line">
          {[
            ['Tempo real', 'coleta + análise contínuas'],
            ['8 análises', 'sentimento, tópicos, buzz…'],
            ['14 dias', 'horizonte de predição'],
            ['LGPD', 'anonimização na origem'],
          ].map(([big, small], i) => (
            <div key={i} className="p-6 text-center">
              <p className="font-display text-2xl font-extrabold text-ink">{big}</p>
              <p className="text-xs text-muted mt-1">{small}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Recursos */}
      <section id="recursos" className="w-full px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
        <div className="max-w-2xl">
          <span className="pill pill-lime mb-4">recursos</span>
          <h2 className="font-display text-4xl font-extrabold tracking-tight text-ink">
            Tudo que você precisa para ler a <span className="text-lime-deep dark:text-lime italic">plateia</span>.
          </h2>
          <p className="mt-3 text-muted">Da captura da conversa à predição de tendências — num pipeline único.</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-12">
          {FEATURES.map((f, i) => {
            const Icon = f.icon;
            return (
              <div key={i} className="cine-card cine-card-hover p-6">
                <span className="grid place-items-center w-11 h-11 rounded-xl bg-surface-2 border border-line text-lime-deep dark:text-lime">
                  <Icon className="w-6 h-6" strokeWidth={2.1} />
                </span>
                <h3 className="font-display font-bold text-ink mt-4">{f.title}</h3>
                <p className="text-sm text-muted mt-2 leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Como funciona */}
      <section id="como-funciona" className="w-full px-4 sm:px-6 lg:px-8 py-16 lg:py-24 border-t border-line">
        <div className="max-w-2xl">
          <span className="pill pill-lime mb-4">como funciona</span>
          <h2 className="font-display text-4xl font-extrabold tracking-tight text-ink">Da mensagem ao insight em 4 passos.</h2>
        </div>
        <div className="grid md:grid-cols-4 gap-5 mt-12">
          {STEPS.map((s, i) => {
            const Icon = s.icon;
            return (
              <div key={i} className="cine-card p-6 relative">
                <span className="font-mono text-sm text-lime-deep dark:text-lime">{s.n}</span>
                <span className="grid place-items-center w-11 h-11 rounded-xl bg-lime text-on-lime mt-3">
                  <Icon className="w-6 h-6" strokeWidth={2.1} />
                </span>
                <h3 className="font-display font-bold text-ink mt-4">{s.title}</h3>
                <p className="text-sm text-muted mt-2">{s.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA lima */}
      <section id="privacidade" className="w-full px-4 sm:px-6 lg:px-8 py-16">
        <div className="cine-card-lime p-10 lg:p-14 grid lg:grid-cols-2 gap-8 items-center">
          <div>
            <h2 className="font-display text-4xl font-extrabold tracking-tight text-on-lime leading-tight">
              Comece a entender seu público hoje.
            </h2>
            <p className="mt-4 text-on-lime/80 max-w-md">
              Acesso restrito a administradores. Privacidade por padrão: identificadores são
              anonimizados antes de qualquer análise.
            </p>
            <Link href="/login" className="inline-flex items-center gap-2 mt-8 px-6 py-3 rounded-full bg-on-lime text-lime font-bold hover:brightness-110 transition">
              Entrar no painel <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="justify-self-end hidden lg:flex items-center gap-4">
            <ShieldCheck className="w-16 h-16 text-on-lime/80" strokeWidth={1.4} />
            <Film className="w-24 h-24 text-on-lime/80" strokeWidth={1.2} />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-line">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="grid place-items-center w-9 h-9 rounded-xl bg-lime text-on-lime">
                <Clapperboard className="w-5 h-5" strokeWidth={2.4} />
              </span>
              <span className="font-display font-extrabold text-lg text-ink">CineAnalytics</span>
            </div>
            <p className="text-sm text-muted mt-4 max-w-xs">Inteligência de público de cinema, do Telegram ao dashboard.</p>
          </div>
          {[
            ['Produto', ['Recursos', 'Como funciona', 'Privacidade']],
            ['Painel', ['Entrar', 'Dashboard', 'Predições']],
            ['Sobre', ['LGPD', 'Documentação', 'Contato']],
          ].map(([title, items], i) => (
            <div key={i}>
              <p className="font-display font-bold text-ink">{title as string}</p>
              <ul className="mt-3 space-y-2 text-sm text-muted">
                {(items as string[]).map((it) => (
                  <li key={it}><a href="/login" className="hover:text-ink transition-colors">{it}</a></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-line">
          <div className="w-full px-4 sm:px-6 lg:px-8 py-5 text-xs text-muted flex flex-col sm:flex-row items-center justify-between gap-2">
            <span>© {new Date().getFullYear()} CineAnalytics — todos os direitos reservados.</span>
            <span className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-lime-deep dark:text-lime" /> dados anonimizados (LGPD)</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
