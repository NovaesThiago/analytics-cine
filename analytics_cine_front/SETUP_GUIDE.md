# 🚀 Quick Setup Guide - CineAnalytics Dashboard

## 5 Passos para Rodar o Dashboard

### Passo 1: Instalar Dependências

```bash
cd frontend/analytics_cine_front
npm install
```

**Tempo esperado:** 2-3 minutos

### Passo 2: Configurar Environment

```bash
cp .env.example .env.local
```

Edite `.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:8080
```

### Passo 3: Iniciar Backend (em outro terminal)

```bash
cd api
go build -o bin/server ./cmd/server/main.go
./bin/server
```

Você deve ver: `servidor iniciado addr: :8080`

### Passo 4: Iniciar Frontend

```bash
npm run dev
```

Você deve ver: `▲ Next.js 16.2.4`

### Passo 5: Abrir no Navegador

Acesse: **http://localhost:3000**

---

## ✅ Verificar se Está Funcionando

- [ ] Backend rodando em `http://localhost:8080`
- [ ] Frontend rodando em `http://localhost:3000`
- [ ] Pode ver as estatísticas (cards com números)
- [ ] Gráficos estão carregando
- [ ] Tema claro/escuro funciona (botão sol/lua no header)

---

## 🎨 Tema Liquidglass

O dashboard usa um tema moderno com:
- **Glassmorphism** - Efeito de vidro nas cards
- **Blur Effects** - Desfoque visual elegante
- **Dark Mode** - Toggle entre claro e escuro
- **Gradients** - Cores suaves (Azul → Roxo)
- **Animações** - Transições suaves

### Mudar Tema
Clique no ícone ☀️/🌙 no canto direito do header

---

## 📊 Componentes Disponíveis

1. **Stats Cards** - 3 métricas principais (total messages, cinemas, users)
2. **Daily Trend** - Gráfico de linha (mensagens por dia)
3. **Top Cinemas** - Gráfico de barras (top 10 cinemas)
4. **Cinema Distribution** - Gráfico de pizza (distribuição)
5. **Hourly Distribution** - Gráfico de área (mensagens por hora)

---

## 🔧 Troubleshooting

### "Failed to fetch" error

```
❌ Falha ao carregar dados. Verifique se o backend está rodando.
```

**Solução:** Certifique-se de que o backend está rodando na porta 8080

```bash
# Terminal 1
cd api
go build -o bin/server ./cmd/server/main.go
./bin/server
```

### Dados vazios nos gráficos

**Possíveis causas:**
1. Não há dados no banco de dados para o período selecionado
2. Altere as datas usando os filtros no dashboard

### Tema não persiste

**Solução:** Limpe o localStorage:
```javascript
// No console do navegador
localStorage.clear()
```

---

## 📱 Estrutura de Pastas

```
frontend/analytics_cine_front/
├── app/                          # Código principal
│   ├── page.tsx                 # Dashboard (EDITAR AQUI)
│   ├── layout.tsx               # Layout global
│   ├── Header.tsx               # Navbar com tema toggle
│   ├── theme-provider.tsx       # Contexto de tema
│   ├── StatsCards.tsx           # Componente de cards
│   ├── DailyTrendChart.tsx      # Componente de gráfico
│   ├── TopCinemasChart.tsx      # Componente de gráfico
│   ├── CinemaDistributionChart.tsx
│   ├── HourlyDistributionChart.tsx
│   └── globals.css              # Estilos globais (LIQUIDGLASS)
│
├── analytics-api.ts             # Cliente HTTP para API
├── .env.local                   # Variáveis de ambiente (NÃO COMMITAR)
├── package.json                 # Dependências
└── tailwind.config.ts           # Configuração Tailwind
```

---

## 🎯 Próximos Passos

### Adicionar Novas Páginas

1. Crie um arquivo em `app/cinemas/page.tsx`
2. Importe o `analyticsAPI` 
3. Use os componentes de chart

```typescript
'use client';
import { analyticsAPI } from '@/analytics-api';

export default function CinemasPage() {
  // Seu código aqui
}
```

### Customizar Cores

Edite `app/globals.css` e `tailwind.config.ts`:

```css
/* globals.css */
.glass {
  background: rgba(255, 255, 255, 0.9); /* Mudar opacidade */
  backdrop-filter: blur(20px); /* Mudar blur */
}
```

### Adicionar Novos Gráficos

```typescript
import { ScatterChart, Scatter } from 'recharts';

// Adicione em page.tsx
<ScatterChart data={data}>
  <Scatter name="Serie" dataKey="value" fill="#3b82f6" />
</ScatterChart>
```

---

## 📚 Recursos

- [Next.js Documentation](https://nextjs.org/docs)
- [Tailwind CSS](https://tailwindcss.com)
- [Recharts Gallery](https://recharts.org)
- [Lucide Icons](https://lucide.dev)

---

## ⚡ Performance Tips

1. **Lazy Load Charts** - Gráficos carregam por demanda
2. **Caching** - Dados são cacheados no cliente
3. **Otimização de Imagens** - Next.js otimiza automaticamente
4. **CSS Otimizado** - Tailwind gera apenas CSS usado

---

**Pronto para começar? Execute:**

```bash
cd frontend/analytics_cine_front
npm install
cp .env.example .env.local
npm run dev
```

Abra: **http://localhost:3000** 🎉

---

**Última atualização:** 2024-01-15
**Status:** ✅ Pronto para produção
