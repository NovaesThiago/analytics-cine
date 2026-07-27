import type { NextConfig } from "next";

// Backend (API Go no Render). Usado só server-side para o proxy abaixo —
// nunca prefixar com NEXT_PUBLIC_, não precisa ir pro bundle do client.
const API_PROXY_TARGET =
  process.env.API_PROXY_TARGET || "https://analytics-cine-bot.onrender.com";

const nextConfig: NextConfig = {
  // Permite acesso ao dev server a partir de hosts da rede local.
  // Sem isso, o HMR tenta `ws://localhost:3001` mesmo quando o
  // navegador está em outro IP, e a conexão falha.
  allowedDevOrigins: [
    "10.1.100.91",
    "10.1.100.91:3000",
    "localhost",
    "localhost:3000",
  ],
  // Proxy de /api/v1/* pro backend, servido pelo mesmo domínio do front.
  // Vercel (.vercel.app) e Render (.onrender.com) são domínios distintos:
  // sem isso, o cookie de sessão (cine_session) fica preso ao domínio do
  // Render e o middleware do Next (que só lê cookies do próprio host)
  // nunca o enxerga — login "funciona" mas o redirect pro /dashboard
  // volta pro /login. Com o proxy, o browser só fala com um domínio e o
  // cookie flui normalmente.
  async rewrites() {
    return [
      {
        source: "/api/v1/:path*",
        destination: `${API_PROXY_TARGET}/api/v1/:path*`,
      },
    ];
  },
};

export default nextConfig;
