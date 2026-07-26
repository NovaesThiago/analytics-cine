# Analytics Cine — Dashboard (Frontend)

Dashboard web em **Next.js 16** para o ecossistema **AnalyticsCineBot**: visualização
de sentimento, tópicos, buzz de filmes, operações e governança sobre dados coletados
de grupos de Telegram.

Este repositório contém **apenas o frontend**. O backend (API Go, bot de Telegram e
worker de NLP) vive no repositório [`analytics_cine_bot`](https://github.com/ViniciuSetorio/analytics_cine_bot)
e é deployado separadamente no Render, com o banco Postgres no Neon.

---

## Stack

- Next.js 16 (App Router) + React 19
- Tailwind CSS 4
- Recharts (gráficos)
- Axios (cliente HTTP)

## Autenticação

O login é feito via `POST /api/v1/auth/login` na API. A API responde com um cookie
de sessão (`cine_session`, JWT assinado, `HttpOnly; Secure; SameSite=None`) — necessário
porque frontend (Vercel) e backend (Render) ficam em domínios diferentes. O
`middleware.ts` deste repo só verifica a *presença* do cookie para redirecionar
`/login` ↔ `/dashboard`; a validação real do JWT acontece na API a cada request
(`withCredentials: true` no `analytics-api.ts`, com redirect para `/login` em 401).

## Variáveis de ambiente

Veja [`.env.example`](./.env.example):

| Variável | Descrição |
|---|---|
| `NEXT_PUBLIC_API_URL` | URL base da API (ex.: `https://analytics-cine-api.onrender.com`) |

## Desenvolvimento local

```bash
cp .env.example .env.local   # ajuste NEXT_PUBLIC_API_URL se necessário
npm install
npm run dev                  # http://localhost:3000
```

Para autenticação funcionar em `localhost`, rode a API do repo `analytics_cine_bot`
localmente com `FRONTEND_ORIGIN=http://localhost:3000` e `COOKIE_SECURE=false`
(veja o `.env.example` daquele repo).

## Deploy (Vercel)

1. [vercel.com](https://vercel.com/) → **Add New → Project** → importe este
   repositório (`analytics-cine`).
2. Framework é detectado automaticamente (Next.js). Configuração já incluída em
   [`vercel.json`](./vercel.json).
3. Em **Settings → Environment Variables**, defina:
   - `NEXT_PUBLIC_API_URL` = URL pública do serviço da API no Render
     (ex.: `https://analytics-cine-api.onrender.com`)
4. Deploy. Pushes subsequentes em `main` disparam deploy automático.
5. Depois do primeiro deploy, copie o domínio gerado pela Vercel
   (`https://analytics-cine.vercel.app` ou similar) e configure-o como
   `FRONTEND_ORIGIN` no serviço da API no Render (permite CORS + cookies
   cross-site). Veja o README do repo backend para detalhes.
