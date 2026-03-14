import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { Role } from "@prisma/client";
import FormNovoMaterial from "./FormNovoMaterial";

export default async function ProfessorMateriaisPage() {
  await requireSession(Role.TEACHER);

  type MaterialRow = {
    id: string;
    title: string;
    classDate: Date | null;
    filePath: string;
    createdAt: Date;
    _count: { students: number };
  };
  type AlunoItem = { id: string; user: { name: string } };

  let materiais: MaterialRow[] = [];
  let alunos: AlunoItem[] = [];

  try {
    const [matRes, aluRes] = await Promise.all([
      prisma.material.findMany({
        orderBy: { createdAt: "desc" },
        include: {
          teacher: { select: { name: true } },
          _count: { select: { students: true } }
        }
      }),
      prisma.studentProfile.findMany({
        where: { status: "ACTIVE" },
        include: { user: { select: { name: true } } }
      })
    ]);
    materiais = matRes as MaterialRow[];
    alunos = aluRes as AlunoItem[];
  } catch {
    // Modo demo
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Materiais</h1>
          <p className="text-sm text-slate-600 mt-0.5">Cadastre materiais e associe aos alunos.</p>
        </div>
        <FormNovoMaterial alunos={alunos} />
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50/80 border-b border-slate-200">
              <tr>
                <th className="text-left px-5 py-4 font-semibold text-slate-700">Título</th>
                <th className="text-left px-5 py-4 font-semibold text-slate-700">Data aula</th>
                <th className="text-left px-5 py-4 font-semibold text-slate-700">Alunos</th>
                <th className="text-left px-5 py-4 font-semibold text-slate-700">Link</th>
              </tr>
            </thead>
            <tbody>
              {materiais.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-5 py-12 text-center text-slate-500">
                    Nenhum material cadastrado. Use o botão &quot;Novo material&quot; para começar.
                  </td>
                </tr>
              )}
              {materiais.map((m) => (
                <tr key={m.id} className="border-b border-slate-100 hover:bg-english-blue/10 transition-colors">
                  <td className="px-5 py-4 font-medium text-slate-900">{m.title}</td>
                  <td className="px-5 py-4 text-slate-600">
                    {m.classDate ? new Date(m.classDate).toLocaleDateString("pt-BR") : "—"}
                  </td>
                  <td className="px-5 py-4 text-slate-600">{m._count.students}</td>
                  <td className="px-5 py-4">
                    <a
                      href={m.filePath}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-english-blue hover:text-english-navy hover:underline"
                    >
                      Abrir
                    </a>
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
