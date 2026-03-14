import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { Role } from "@prisma/client";
import Link from "next/link";
import FormNovoAluno from "./FormNovoAluno";

export default async function ProfessorAlunosPage() {
  await requireSession(Role.TEACHER);

  type AlunoRow = {
    id: string;
    startDate: Date;
    status: string;
    user: { id: string; name: string; email: string };
    _count: { lessons: number; payments: number };
  };
  let alunos: AlunoRow[] = [];
  try {
    const res = await prisma.studentProfile.findMany({
      orderBy: { startDate: "desc" },
      include: {
        user: { select: { id: true, name: true, email: true } },
        _count: { select: { lessons: true, payments: true } }
      }
    });
    alunos = res as AlunoRow[];
  } catch {
    // Modo demo
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Alunos</h1>
          <p className="text-sm text-slate-600 mt-0.5">Cadastre e gerencie os alunos das suas aulas.</p>
        </div>
        <FormNovoAluno />
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50/80 border-b border-slate-200">
              <tr>
                <th className="text-left px-5 py-4 font-semibold text-slate-700">Nome</th>
                <th className="text-left px-5 py-4 font-semibold text-slate-700">E-mail</th>
                <th className="text-left px-5 py-4 font-semibold text-slate-700">Início</th>
                <th className="text-left px-5 py-4 font-semibold text-slate-700">Status</th>
                <th className="text-left px-5 py-4 font-semibold text-slate-700">Aulas</th>
                <th className="text-left px-5 py-4 font-semibold text-slate-700"></th>
              </tr>
            </thead>
            <tbody>
              {alunos.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-slate-500">
                    Nenhum aluno cadastrado. Use o botão &quot;Novo aluno&quot; para começar.
                  </td>
                </tr>
              )}
              {alunos.map((a) => (
                <tr key={a.id} className="border-b border-slate-100 hover:bg-english-blue/10 transition-colors">
                  <td className="px-5 py-4 font-medium text-slate-900">{a.user.name}</td>
                  <td className="px-5 py-4 text-slate-600">{a.user.email}</td>
                  <td className="px-5 py-4 text-slate-600">
                    {new Date(a.startDate).toLocaleDateString("pt-BR")}
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={
                        a.status === "ACTIVE"
                          ? "badge-success"
                          : "bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded-lg text-xs font-medium"
                      }
                    >
                      {a.status === "ACTIVE" ? "Ativo" : "Inativo"}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-slate-600">{a._count.lessons}</td>
                  <td className="px-5 py-4">
                    <Link
                      href={`/professor/alunos/${a.id}`}
                      className="font-medium text-english-blue hover:text-english-navy hover:underline"
                    >
                      Ver
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
