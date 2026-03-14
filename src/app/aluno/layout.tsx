import Link from "next/link";
import type { ReactNode } from "react";
import { requireSession } from "@/lib/auth";
import { Role } from "@prisma/client";
import LogoutButton from "@/components/LogoutButton";

export default async function AlunoLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await requireSession(Role.STUDENT);

  return (
    <div className="grid gap-8 md:grid-cols-[280px,1fr]">
      <aside className="card-chic h-fit p-6 space-y-6">
        <div className="pb-4 border-b border-slate-100">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
            Aluno
          </p>
          <p className="font-display font-semibold text-english-navy mt-1.5 text-lg">
            {session.name}
          </p>
          <p className="text-xs text-slate-500 truncate mt-0.5">{session.email}</p>
        </div>
        <nav className="space-y-0.5 text-sm">
          <Link
            href="/aluno"
            className="block rounded-xl px-3.5 py-2.5 font-medium text-slate-700 hover:bg-english-blue/10 hover:text-english-blue transition-colors"
          >
            Resumo
          </Link>
          <Link
            href="/aluno/materiais"
            className="block rounded-xl px-3.5 py-2.5 font-medium text-slate-700 hover:bg-english-blue/10 hover:text-english-blue transition-colors"
          >
            Materiais
          </Link>
          <Link
            href="/aluno/aulas"
            className="block rounded-xl px-3.5 py-2.5 font-medium text-slate-700 hover:bg-english-blue/10 hover:text-english-blue transition-colors"
          >
            Minhas aulas
          </Link>
          <Link
            href="/aluno/mensalidades"
            className="block rounded-xl px-3.5 py-2.5 font-medium text-slate-700 hover:bg-english-blue/10 hover:text-english-blue transition-colors"
          >
            Mensalidades
          </Link>
          <div className="pt-4 mt-3 border-t border-slate-100">
            <LogoutButton />
          </div>
        </nav>
      </aside>
      <section className="min-w-0">{children}</section>
    </div>
  );
}
