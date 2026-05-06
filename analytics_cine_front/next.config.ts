import type { NextConfig } from "next";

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
};

export default nextConfig;
