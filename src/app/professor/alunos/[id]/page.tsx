import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { Role } from "@prisma/client";
import Link from "next/link";
import { notFound } from "next/navigation";

export default async function ProfessorAlunoDetailPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  await requireSession(Role.TEACHER);
  const { id } = await params;
  const aluno = await prisma.studentProfile.findUnique({
    where: { id },
    include: {
      user: true,
      lessons: { orderBy: { date: "desc" }, take: 30, include: { material: true } },
      payments: { orderBy: { dueDate: "desc" }, take: 12 },
      materials: { include: { material: true } }
    }
  });
  if (!aluno) notFound();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link href="/professor/alunos" className="text-sm text-english-blue hover:underline mb-1 block">
            ← Voltar aos alunos
          </Link>
          <h1 className="text-2xl font-semibold text-slate-900">{aluno.user.name}</h1>
          <p className="text-slate-600">{aluno.user.email}</p>
        </div>
        <span
          className={
            aluno.status === "ACTIVE"
              ? "text-emerald-600 bg-emerald-50 px-3 py-1 rounded-lg text-sm font-medium"
              : "text-slate-500 bg-slate-100 px-3 py-1 rounded-lg text-sm"
          }
        >
          {aluno.status === "ACTIVE" ? "Ativo" : "Inativo"}
        </span>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="card p-4">
          <h2 className="text-sm font-semibold text-slate-900 mb-3">Aulas recentes</h2>
          <ul className="space-y-2 max-h-64 overflow-auto">
            {aluno.lessons.length === 0 && (
              <li className="text-sm text-slate-500">Nenhuma aula registrada.</li>
            )}
            {aluno.lessons.map((l) => (
              <li key={l.id} className="flex justify-between text-sm">
                <span>{new Date(l.date).toLocaleString("pt-BR")}</span>
                <span className="text-slate-500">{l.material?.title || "—"}</span>
              </li>
            ))}
          </ul>
          <Link href="/professor/agenda" className="text-xs text-english-blue mt-2 inline-block">
            Ver agenda completa
          </Link>
        </div>
        <div className="card p-4">
          <h2 className="text-sm font-semibold text-slate-900 mb-3">Mensalidades</h2>
          <ul className="space-y-2 max-h-64 overflow-auto">
            {aluno.payments.length === 0 && (
              <li className="text-sm text-slate-500">Nenhum pagamento registrado.</li>
            )}
            {aluno.payments.map((p) => (
              <li key={p.id} className="flex justify-between text-sm">
                <span>{new Date(p.dueDate).toLocaleDateString("pt-BR")}</span>
                <span>R$ {Number(p.amount).toFixed(2)}</span>
                <span
                  className={
                    p.status === "PAID"
                      ? "text-emerald-600"
                      : p.status === "LATE"
                        ? "text-red-600"
                        : "text-amber-600"
                  }
                >
                  {p.status === "PAID" ? "Pago" : p.status === "LATE" ? "Atrasado" : "Pendente"}
                </span>
              </li>
            ))}
          </ul>
          <Link href="/professor/mensalidades" className="text-xs text-english-blue mt-2 inline-block">
            Ver mensalidades
          </Link>
        </div>
      </div>

      <div className="card p-4">
        <h2 className="text-sm font-semibold text-slate-900 mb-3">Materiais disponibilizados</h2>
        <ul className="space-y-2">
          {aluno.materials.length === 0 && (
            <li className="text-sm text-slate-500">Nenhum material.</li>
          )}
          {aluno.materials.map((sm) => (
            <li key={sm.id} className="flex justify-between items-center text-sm">
              <span>{sm.material.title}</span>
              <span className="text-slate-500">
                {new Date(sm.createdAt).toLocaleDateString("pt-BR")}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
