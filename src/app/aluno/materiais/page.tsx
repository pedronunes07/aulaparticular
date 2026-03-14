import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { Role } from "@prisma/client";

export default async function AlunoMateriaisPage() {
  const session = await requireSession(Role.STUDENT);
  const profile = await prisma.studentProfile.findUnique({
    where: { userId: session.id }
  });
  if (!profile) {
    return (
      <div className="card p-4">
        <p className="text-slate-600">Perfil de aluno não encontrado.</p>
      </div>
    );
  }

  const materials = await prisma.studentMaterial.findMany({
    where: { studentId: profile.id },
    orderBy: { createdAt: "desc" },
    include: { material: true }
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Materiais</h1>
        <p className="text-sm text-slate-600">
          Materiais disponibilizados pelo professor.
        </p>
      </div>

      <div className="card p-4">
        {materials.length === 0 ? (
          <p className="text-slate-500">Nenhum material disponibilizado ainda.</p>
        ) : (
          <ul className="space-y-3">
            {materials.map((sm) => (
              <li
                key={sm.id}
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 p-3 rounded-lg border border-slate-200 hover:bg-slate-50/50"
              >
                <div>
                  <p className="font-medium text-slate-900">{sm.material.title}</p>
                  {sm.material.description && (
                    <p className="text-sm text-slate-500 mt-0.5">{sm.material.description}</p>
                  )}
                  <p className="text-xs text-slate-400 mt-1">
                    Disponível em {new Date(sm.createdAt).toLocaleDateString("pt-BR")}
                  </p>
                </div>
                <a
                  href={sm.material.filePath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary text-center shrink-0"
                >
                  Abrir arquivo
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
