import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { Role } from "@prisma/client";

export default async function AlunoMensalidadesPage() {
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

  const payments = await prisma.payment.findMany({
    where: { studentId: profile.id },
    orderBy: { dueDate: "desc" }
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Mensalidades</h1>
        <p className="text-sm text-slate-600">
          Acompanhe o status dos seus pagamentos.
        </p>
      </div>

      <div className="card overflow-hidden">
        {payments.length === 0 ? (
          <div className="p-6">
            <p className="text-slate-500">Nenhuma mensalidade registrada.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-slate-700">Vencimento</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-700">Valor</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-700">Status</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-700">Pagamento</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={p.id} className="border-b border-slate-100">
                    <td className="px-4 py-3 text-slate-900">
                      {new Date(p.dueDate).toLocaleDateString("pt-BR")}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      R$ {Number(p.amount).toFixed(2)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={
                          p.status === "PAID"
                            ? "text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded text-xs font-medium"
                            : p.status === "LATE"
                              ? "text-red-600 bg-red-50 px-2 py-0.5 rounded text-xs font-medium"
                              : "text-amber-600 bg-amber-50 px-2 py-0.5 rounded text-xs font-medium"
                        }
                      >
                        {p.status === "PAID" ? "Pago" : p.status === "LATE" ? "Atrasado" : "Pendente"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      {p.paidDate
                        ? new Date(p.paidDate).toLocaleDateString("pt-BR")
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
