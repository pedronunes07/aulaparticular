import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { Role, PaymentStatus } from "@prisma/client";

export default async function AlunoDashboardPage() {
  const session = await requireSession(Role.STUDENT);

  const aluno = await prisma.studentProfile.findUnique({
    where: { userId: session.id },
    include: {
      user: true,
      lessons: {
        orderBy: { date: "desc" },
        take: 5,
        include: { material: true }
      },
      payments: {
        orderBy: { dueDate: "desc" },
        take: 2
      },
      materials: {
        orderBy: { createdAt: "desc" },
        take: 5,
        include: { material: true }
      }
    }
  });

  if (!aluno) {
    return (
      <div className="card p-4">
        <p className="text-sm text-slate-600">
          Nenhum perfil de aluno encontrado. Fale com o professor.
        </p>
      </div>
    );
  }

  const proximaAula = await prisma.lesson.findFirst({
    where: {
      studentId: aluno.id,
      date: { gte: new Date() }
    },
    orderBy: { date: "asc" },
    include: { material: true }
  });

  const pagamentoAtual = aluno.payments[0];
  let statusMensalidadeLabel = "Sem registro";
  if (pagamentoAtual) {
    if (pagamentoAtual.status === PaymentStatus.PAID) {
      statusMensalidadeLabel = "Pago";
    } else if (pagamentoAtual.status === PaymentStatus.PENDING) {
      statusMensalidadeLabel = "Pendente";
    } else {
      statusMensalidadeLabel = "Atrasado";
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          Olá, {aluno.user.name}
        </h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Acompanhe suas aulas, materiais e mensalidade.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="card p-5 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Status da mensalidade
          </p>
          <p className="text-xl font-bold text-slate-900">{statusMensalidadeLabel}</p>
          {pagamentoAtual && (
            <p className="text-xs text-slate-500">
              Venc.: {new Date(pagamentoAtual.dueDate).toLocaleDateString("pt-BR")}
            </p>
          )}
        </div>
        <div className="card p-5 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Próxima aula
          </p>
          {proximaAula ? (
            <>
              <p className="text-sm font-semibold text-slate-900">
                {new Date(proximaAula.date).toLocaleString("pt-BR", {
                  day: "2-digit",
                  month: "2-digit",
                  hour: "2-digit",
                  minute: "2-digit"
                })}
              </p>
              <p className="text-xs text-slate-500">
                {proximaAula.material?.title || "a definir"}
              </p>
            </>
          ) : (
            <p className="text-sm text-slate-500">Nenhuma próxima aula.</p>
          )}
        </div>
        <div className="card p-5 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Materiais
          </p>
          <p className="text-xl font-bold text-slate-900">{aluno.materials.length}</p>
          <p className="text-xs text-slate-500">disponíveis</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="card p-5 space-y-4">
          <h2 className="text-base font-semibold text-slate-900">Materiais disponibilizados</h2>
          <div className="space-y-2 max-h-72 overflow-auto pr-1">
            {aluno.materials.length === 0 && (
              <p className="text-sm text-slate-500 py-2">Nenhum material ainda.</p>
            )}
            {aluno.materials.map((sm) => (
              <div
                key={sm.id}
                className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/50 px-4 py-3"
              >
                <div>
                  <p className="font-medium text-slate-900">{sm.material.title}</p>
                  <p className="text-xs text-slate-500">
                    {new Date(sm.createdAt).toLocaleDateString("pt-BR")}
                  </p>
                </div>
                <a
                  href={sm.material.filePath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-english-blue hover:underline"
                >
                  Abrir
                </a>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-5 space-y-4">
          <h2 className="text-base font-semibold text-slate-900">Histórico de aulas</h2>
          <div className="space-y-2 max-h-72 overflow-auto pr-1">
            {aluno.lessons.length === 0 && (
              <p className="text-sm text-slate-500 py-2">Nenhuma aula registrada.</p>
            )}
            {aluno.lessons.map((aula) => (
              <div
                key={aula.id}
                className="rounded-xl border border-slate-100 bg-slate-50/50 px-4 py-3"
              >
                <p className="font-medium text-slate-900">
                  {new Date(aula.date).toLocaleDateString("pt-BR")}
                </p>
                <p className="text-xs text-slate-500">
                  {aula.material?.title || "não informado"}
                </p>
                {aula.notes && <p className="text-xs text-slate-500 mt-1">{aula.notes}</p>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

