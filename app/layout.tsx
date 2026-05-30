// app/layout.tsx
import type { Metadata } from "next";
import { Bricolage_Grotesque, Manrope, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "./theme-provider";
import { Header } from "./Header";
import { ThemeScript } from "./theme-script";
import { FiltersProvider } from "./FiltersContext";

// Display — grotesca com caráter, para títulos grandes
const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
});

// UI / corpo — geométrica premium e legível
const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

// Números tabulares, IDs e "código de barras" do ingresso
const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  title: "CineAnalytics — Cinema Intelligence",
  description: "Painel de inteligência para conversas, sentimento e tendências de cinema.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${bricolage.variable} ${manrope.variable} ${jetbrains.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <ThemeScript />
        <ThemeProvider>
          <FiltersProvider>
            <Header />
            <main className="flex-1">
              {children}
            </main>
            <footer className="border-t border-line mt-20">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-muted">
                <div className="flex items-center gap-2">
                  <span className="inline-block w-2 h-2 rounded-full bg-lime" />
                  <span className="font-display font-semibold text-ink">CineAnalytics</span>
                </div>
                <p>© {new Date().getFullYear()} — Cinema intelligence, em tempo real.</p>
              </div>
            </footer>
          </FiltersProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
