import "./globals.css";
import type { ReactNode } from "react";
import Link from "next/link";

export const metadata = {
  title: "Gestão de Aulas de Inglês",
  description: "Plataforma para gerenciamento de aulas particulares de inglês",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen font-sans">
        <div className="min-h-screen flex flex-col">
          <header className="header-chic sticky top-0 z-10">
            <div className="mx-auto max-w-6xl px-5 py-4 flex items-center justify-between">
              <Link
                href="/"
                className="flex items-center gap-3 group transition-transform duration-200 hover:scale-[1.02]"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-english-blue text-white text-lg font-bold shadow-md ring-2 ring-english-amber/20 group-hover:bg-english-navy transition-colors">
                  EN
                </span>
                <div className="flex flex-col">
                  <span className="font-display font-bold text-english-navy text-lg tracking-tight">
                    Aulas de Inglês
                  </span>
                  <span className="text-xs text-slate-500 font-medium">
                    Plataforma para professor e alunos
                  </span>
                </div>
              </Link>
            </div>
          </header>
          <main className="flex-1">
            <div className="mx-auto max-w-6xl px-5 py-8">{children}</div>
          </main>
        </div>
      </body>
    </html>
  );
}
