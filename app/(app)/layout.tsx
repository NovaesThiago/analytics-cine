// app/(app)/layout.tsx — shell do painel protegido.
// O acesso é guardado pelo middleware (redireciona p/ /login sem cookie de
// sessão) e pela API (401 nas rotas protegidas).
import { Header } from "./Header";
import { FiltersProvider } from "./FiltersContext";

export default function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <FiltersProvider>
      <Header />
      <main className="flex-1">{children}</main>
      <footer className="border-t border-line mt-20">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-muted">
          <div className="flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-lime" />
            <span className="font-display font-semibold text-ink">CineAnalytics</span>
          </div>
          <p>© {new Date().getFullYear()} — Cinema intelligence, em tempo real.</p>
        </div>
      </footer>
    </FiltersProvider>
  );
}
