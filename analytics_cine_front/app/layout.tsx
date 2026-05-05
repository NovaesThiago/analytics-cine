// app/layout.tsx
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "./theme-provider";
import { Header } from "./Header";
import { ThemeScript } from "./theme-script";
import { FiltersProvider } from "./FiltersContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CineAnalytics - Cinema Dashboard",
  description: "Modern analytics dashboard for cinema messages and engagement",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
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
            <footer className="border-t border-gray-200/50 dark:border-gray-800/50 py-8 mt-16">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-gray-600 dark:text-gray-400">
                <p>© 2024 CineAnalytics. All rights reserved.</p>
              </div>
            </footer>
          </FiltersProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}