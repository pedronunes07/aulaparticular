import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { Role } from "@prisma/client";
import FormNovaAula from "./FormNovaAula";

export default async function ProfessorAgendaPage() {
  await requireSession(Role.TEACHER);

  type AulaRow = {
    id: string;
    date: Date;
    notes: string | null;
    student: { user: { name: string } };
    material: { title: string } | null;
  };
  type AlunoItem = { id: string; user: { name: string } };
  type MaterialItem = { id: string; title: string };

  let aulas: AulaRow[] = [];
  let alunos: AlunoItem[] = [];
  let materiais: MaterialItem[] = [];

  try {
    const [aulasRes, alunosRes, materiaisRes] = await Promise.all([
      prisma.lesson.findMany({
        orderBy: { date: "desc" },
        take: 100,
        include: {
          student: { include: { user: { select: { name: true } } } },
          material: { select: { id: true, title: true } }
        }
      }),
      prisma.studentProfile.findMany({
        where: { status: "ACTIVE" },
        orderBy: { startDate: "desc" },
        include: { user: { select: { name: true } } }
      }),
      prisma.material.findMany({ orderBy: { title: "asc" }, select: { id: true, title: true } })
    ]);
    aulas = aulasRes as AulaRow[];
    alunos = alunosRes as AlunoItem[];
    materiais = materiaisRes;
  } catch {
    // Modo demo
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Agenda</h1>
          <p className="text-sm text-slate-600 mt-0.5">Registre e visualize as aulas por aluno.</p>
        </div>
        <FormNovaAula alunos={alunos} materiais={materiais} />
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50/80 border-b border-slate-200">
              <tr>
                <th className="text-left px-5 py-4 font-semibold text-slate-700">Data/Hora</th>
                <th className="text-left px-5 py-4 font-semibold text-slate-700">Aluno</th>
                <th className="text-left px-5 py-4 font-semibold text-slate-700">Material</th>
                <th className="text-left px-5 py-4 font-semibold text-slate-700">Observações</th>
              </tr>
            </thead>
            <tbody>
              {aulas.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-5 py-12 text-center text-slate-500">
                    Nenhuma aula cadastrada. Use o botão &quot;Nova aula&quot; para registrar.
                  </td>
                </tr>
              )}
              {aulas.map((a) => (
                <tr key={a.id} className="border-b border-slate-100 hover:bg-english-blue/10 transition-colors">
                  <td className="px-5 py-4 font-medium text-slate-900">
                    {new Date(a.date).toLocaleString("pt-BR", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit"
                    })}
                  </td>
                  <td className="px-5 py-4 font-medium text-slate-900">{a.student.user.name}</td>
                  <td className="px-5 py-4 text-slate-600">{a.material?.title || "—"}</td>
                  <td className="px-5 py-4 text-slate-500 max-w-[200px] truncate">{a.notes || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
