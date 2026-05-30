import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const SESSION_COOKIE = 'cine_session';

// Rotas do painel que exigem sessão (o cookie é setado pela API Go).
const PROTECTED_PREFIXES = [
  '/dashboard',
  '/sentiment',
  '/topics',
  '/movies',
  '/predictions',
  '/search',
  '/conversas',
  '/health',
  '/moderation',
  '/cinemas',
  '/users',
  '/audit',
  '/config',
  '/exports',
];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const hasSession = Boolean(req.cookies.get(SESSION_COOKIE)?.value);

  const isProtected = PROTECTED_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(p + '/'),
  );

  // Sem sessão tentando acessar o painel → manda para o login (guarda o destino).
  if (isProtected && !hasSession) {
    const url = req.nextUrl.clone();
    url.pathname = '/login';
    url.searchParams.set('next', pathname);
    return NextResponse.redirect(url);
  }

  // Já logado tentando ver o login → vai direto para o painel.
  if (pathname === '/login' && hasSession) {
    const url = req.nextUrl.clone();
    url.pathname = '/dashboard';
    url.search = '';
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  // Roda em tudo, exceto assets estáticos e internals do Next.
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|webp|gif|ico)$).*)'],
};
