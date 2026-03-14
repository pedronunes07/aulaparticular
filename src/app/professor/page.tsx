import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { Role, PaymentStatus } from "@prisma/client";
import Link from "next/link";

export default async function ProfessorDashboardPage() {
  const session = await requireSession(Role.TEACHER);

  type AulaComRel = {
    id: string;
    date: Date;
    notes: string | null;
    student: { user: { name: string } };
    material: { title: string } | null;
  };

  let alunosAtivos = 0;
  let pagamentosPendentes = 0;
  let proximasAulas: AulaComRel[] = [];
  let ultimosMateriais: { id: string; title: string; createdAt: Date }[] = [];

  try {
    const [nAlunos, nPag, aulas, materiais] = await Promise.all([
      prisma.studentProfile.count({ where: { status: "ACTIVE" } }),
      prisma.payment.count({
        where: {
          OR: [{ status: PaymentStatus.PENDING }, { status: PaymentStatus.LATE }]
        }
      }),
      prisma.lesson.findMany({
        where: { date: { gte: new Date() } },
        orderBy: { date: "asc" },
        take: 5,
        include: { student: { include: { user: true } }, material: true }
      }),
      prisma.material.findMany({ orderBy: { createdAt: "desc" }, take: 5 })
    ]);
    alunosAtivos = nAlunos;
    pagamentosPendentes = nPag;
    proximasAulas = aulas as AulaComRel[];
    ultimosMateriais = materiais as { id: string; title: string; createdAt: Date }[];
  } catch {
    // Modo demo ou banco indisponível
  }

  return (
    <div className="space-y-6">
      {session.id === "demo-teacher" && (
        <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-800">
          <strong>Modo demonstração.</strong> Você entrou sem banco de dados. Para usar alunos, aulas e mensalidades, configure o <code className="bg-amber-100 px-1 rounded">DATABASE_URL</code> no .env e rode <code className="bg-amber-100 px-1 rounded">npx prisma migrate dev</code>.
        </div>
      )}

      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Visão geral</h1>
        <p className="text-sm text-slate-600 mt-0.5">Resumo dos seus alunos, aulas e mensalidades.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card p-5 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Alunos ativos</p>
          <p className="text-3xl font-bold text-slate-900">{alunosAtivos}</p>
          <Link href="/professor/alunos" className="text-sm font-medium text-english-blue hover:underline">
            Ver alunos →
          </Link>
        </div>
        <div className="card p-5 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Pagamentos pendentes</p>
          <p className="text-3xl font-bold text-slate-900">{pagamentosPendentes}</p>
          <Link href="/professor/mensalidades" className="text-sm font-medium text-english-blue hover:underline">
            Ver mensalidades →
          </Link>
        </div>
        <div className="card p-5 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Próximas aulas</p>
          <p className="text-3xl font-bold text-slate-900">{proximasAulas.length}</p>
          <Link href="/professor/agenda" className="text-sm font-medium text-english-blue hover:underline">
            Ver agenda →
          </Link>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Próximas aulas</h2>
            <Link href="/professor/agenda" className="text-sm text-english-blue hover:underline">
              Ver todas
            </Link>
          </div>
          <div className="space-y-2">
            {proximasAulas.length === 0 && (
              <p className="text-sm text-slate-500 py-4">Nenhuma aula futura cadastrada.</p>
            )}
            {proximasAulas.map((aula) => (
              <div
                key={aula.id}
                className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/50 px-4 py-3"
              >
                <div>
                  <p className="font-medium text-slate-900">{aula.student.user.name}</p>
                  <p className="text-xs text-slate-500">
                    {new Date(aula.date).toLocaleString("pt-BR", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit"
                    })}
                  </p>
                </div>
                <p className="text-xs text-slate-500 max-w-[140px] truncate">
                  {aula.material?.title || "—"}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Últimos materiais</h2>
            <Link href="/professor/materiais" className="text-sm text-english-blue hover:underline">
              Ver todos
            </Link>
          </div>
          <div className="space-y-2">
            {ultimosMateriais.length === 0 && (
              <p className="text-sm text-slate-500 py-4">Nenhum material cadastrado ainda.</p>
            )}
            {ultimosMateriais.map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/50 px-4 py-3"
              >
                <p className="font-medium text-slate-900">{m.title}</p>
                <p className="text-xs text-slate-500">
                  {new Date(m.createdAt).toLocaleDateString("pt-BR")}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
