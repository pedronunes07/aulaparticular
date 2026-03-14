import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { Role } from "@prisma/client";

export default async function AlunoAulasPage() {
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

  const lessons = await prisma.lesson.findMany({
    where: { studentId: profile.id },
    orderBy: { date: "desc" },
    include: { material: true }
  });

  const now = new Date();
  const proximas = lessons.filter((l) => new Date(l.date) >= now);
  const passadas = lessons.filter((l) => new Date(l.date) < now);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Minhas aulas</h1>
        <p className="text-sm text-slate-600">
          Histórico e próximas aulas agendadas.
        </p>
      </div>

      {proximas.length > 0 && (
        <div className="card p-4">
          <h2 className="text-sm font-semibold text-slate-900 mb-3">Próximas aulas</h2>
          <ul className="space-y-2">
            {proximas.map((l) => (
              <li
                key={l.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-lg border border-slate-200 bg-english-blue/10"
              >
                <div>
                  <p className="font-medium text-slate-900">
                    {new Date(l.date).toLocaleString("pt-BR", {
                      weekday: "long",
                      day: "2-digit",
                      month: "long",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit"
                    })}
                  </p>
                  <p className="text-sm text-slate-600">
                    Material: {l.material?.title || "a definir"}
                  </p>
                  {l.notes && (
                    <p className="text-sm text-slate-500 mt-1">{l.notes}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="card p-4">
        <h2 className="text-sm font-semibold text-slate-900 mb-3">Histórico de aulas</h2>
        {passadas.length === 0 ? (
          <p className="text-slate-500">Nenhuma aula registrada ainda.</p>
        ) : (
          <ul className="space-y-2">
            {passadas.map((l) => (
              <li
                key={l.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-lg border border-slate-200"
              >
                <div>
                  <p className="font-medium text-slate-900">
                    {new Date(l.date).toLocaleString("pt-BR", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit"
                    })}
                  </p>
                  <p className="text-sm text-slate-600">
                    Material: {l.material?.title || "não informado"}
                  </p>
                  {l.notes && (
                    <p className="text-sm text-slate-500 mt-1">{l.notes}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
