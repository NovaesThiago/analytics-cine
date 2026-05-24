# 🎬 Frontend Web Dashboard (AnalyticsCine)

O **AnalyticsCine Dashboard** é o painel de visualização administrativa de alto padrão para o ecossistema **AnalyticsCineBot**. Construído com tecnologias web de ponta, ele fornece aos gestores dos cinemas uma visão analítica rica, interativa e em tempo real sobre a atividade de seus canais.

---

## 🎨 Design System: Liquidglass UI

A interface foi projetada utilizando as melhores diretrizes estéticas modernas da web:
- **Glassmorphism:** Cartões ricos com transparência, bordas sutis e efeito de desfoque de fundo (`backdrop-blur`).
- **Gradients Dinâmicos:** Fundos com gradientes radiais animados que se movem de forma suave para gerar dinamismo.
- **Dark/Light Mode:** Suporte nativo completo a temas claro e escuro. A escolha do usuário é gerenciada via **Context API** e persistida automaticamente no `localStorage` do navegador.

---

## 🏗️ Arquitetura do Sistema

O projeto é estruturado sobre o **Next.js (App Router)** e escrito inteiramente em **TypeScript Strict Mode**:

```
analytics_cine_front/
├── app/
│   ├── layout.tsx              # Estrutura HTML global e injeção do ThemeProvider
│   ├── page.tsx                # Dashboard Inicial (Overview)
│   ├── Header.tsx              # Menu de navegação responsivo (Mobile + Desktop)
│   ├── theme-provider.tsx      # Contexto do Tema Claro/Escuro
│   ├── globals.css             # Definições do Tailwind 4 e classes Liquidglass
│   │
│   # Páginas Específicas (Fases 1, 3 e 5)
│   ├── sentiment/              # Painel de análise de sentimentos e evolução qualitativa
│   ├── topics/                 # Treemap interativo de tópicos recorrentes
│   ├── movies/                 # Buzz de menções e aceitação de filmes
│   ├── predictions/            # Forecast estatístico do Prophet
│   ├── search/                 # Barra de busca semântica em tempo real
│   └── conversas/              # Interface chat unificada (WhatsApp-style)
│
├── analytics-api.ts            # Cliente Axios centralizado com interfaces tipadas
├── tailwind.config.ts          # Extensões e paletas de cores do design system
└── tsconfig.json               # Configurações estritas do TypeScript
```

---

## 🔌 Integração com API & Tipagem (`analytics-api.ts`)

Toda a comunicação com o backend em Go é feita através de um cliente **Axios** centralizado. Ele fornece fallbacks estruturados (`safeGet`) para permitir demonstrações locais robustas em caso de falha de conexão.

### Interfaces Tipadas Fundamentais:
```typescript
export interface MessageStats {
  total_messages: number;
  total_cinemas: number;
  total_users: number;
}

export interface DailyCount {
  date: string;
  count: number;
}

export interface MovieBuzz {
  movie_id: number;
  title: string;
  mention_count: number;
  sentiment_score: number;
}
```

---

## 📊 Gráficos Interativos (Recharts)

O painel utiliza a biblioteca **Recharts** totalmente customizada e adaptada para tipagem estrita do React 19:
1. **StatsCards:** Cards inteligentes apresentando KPIs de volume.
2. **DailyTrendChart:** Gráfico de linha exibindo o tráfego de mensagens por dia.
3. **TopCinemasChart:** Gráficos de barras horizontais listando os chats mais ativos.
4. **CinemaDistributionChart:** Donut chart representando a distribuição de mensagens por grupo.
5. **HourlyDistributionChart:** Gráfico de área que expõe a atividade por hora do dia.
6. **SentimentDistribution:** Donut chart de distribuição de sentimento (positivo/neutro/negativo).
7. **SentimentTrend:** Linha temporal de variação do índice de sentimento.
8. **TopicsTreemap:** Treemap interativo navegável (drill-down) que agrupa os tópicos da conversação.

---

## 🌐 Páginas e Níveis de Integração

O painel possui 15 páginas, divididas entre **funcionalidades dinâmicas (produção)** e **previews administrativos (demonstrativos)**:

| Rota | Descrição do Painel | Conexão com API Go |
|---|---|---|
| `/` | Dashboard Geral de Volume | 🟢 100% Dinâmico |
| `/sentiment` | Análise Qualitativa de Sentimento | 🟢 100% Dinâmico |
| `/topics` | Treemap de Assuntos | 🟢 100% Dinâmico |
| `/movies` | Ranking de Buzz e Filmes | 🟢 100% Dinâmico |
| `/predictions` | Gráficos de Forecast (Prophet) | 🟢 100% Dinâmico |
| `/search` | Busca Semântica por IA | 🟢 100% Dinâmico |
| `/conversas` | Chat Interativo com Whitelist | 🟢 100% Dinâmico |
| `/health` | Monitor de Servidores / Infraestrutura | 🟡 Demo Preview |
| `/moderation` | Fila de Mensagens Ofensivas | 🟡 Demo Preview |
| `/cinemas` | Configurações da Whitelist | 🟡 Demo Preview |
| `/users` | Gestão de Permissões de Usuários | 🟡 Demo Preview |
| `/audit` | Log Geral de Auditoria SRE | 🟡 Demo Preview |
| `/config` | Painel de Tuning de IA (Prompts) | 🟡 Demo Preview |
| `/exports` | Geração de Relatórios CSV/PDF | 🟡 Demo Preview |

---

## 🚀 Como Executar Localmente

### Pré-requisitos
- Node.js v18+ ou v20+
- npm, yarn ou pnpm

### Passo a Passo
1. Acesse a pasta do frontend:
   ```bash
   cd frontend/analytics_cine_front
   ```
2. Instale as dependências de produção:
   ```bash
   npm install
   ```
3. Configure a URL da API criando um arquivo `.env.local`:
   ```bash
   echo "NEXT_PUBLIC_API_URL=http://localhost:8080" > .env.local
   ```
4. Rode em modo de desenvolvimento:
   ```bash
   npm run dev
   ```
Acesse `http://localhost:3000` em seu navegador.

### Build de Produção
Para verificar erros de tipagem estrita do TypeScript e empacotar a aplicação para produção:
```bash
npm run build
npm start
```
