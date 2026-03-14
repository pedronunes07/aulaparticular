import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { Role } from "@prisma/client";
import FormNovaMensalidade from "./FormNovaMensalidade";
import ListaMensalidades from "./ListaMensalidades";

export default async function ProfessorMensalidadesPage() {
  await requireSession(Role.TEACHER);

  type PaymentRow = {
    id: string;
    amount: unknown;
    dueDate: Date;
    paidDate: Date | null;
    status: string;
    notes: string | null;
    student: { id: string; user: { name: string; email: string } };
  };
  type AlunoItem = { id: string; user: { name: string } };

  let payments: PaymentRow[] = [];
  let alunos: AlunoItem[] = [];

  try {
    const [payRes, aluRes] = await Promise.all([
      prisma.payment.findMany({
        orderBy: { dueDate: "desc" },
        include: { student: { include: { user: { select: { name: true, email: true } } } } }
      }),
      prisma.studentProfile.findMany({
        where: { status: "ACTIVE" },
        orderBy: { startDate: "desc" },
        include: { user: { select: { name: true } } }
      })
    ]);
    payments = payRes as PaymentRow[];
    alunos = aluRes as AlunoItem[];
  } catch {
    // Modo demo
  }

  const paymentsJson = payments.map((p) => ({
    id: p.id,
    amount: Number(p.amount),
    dueDate: p.dueDate.toISOString(),
    paidDate: p.paidDate?.toISOString() ?? null,
    status: p.status,
    notes: p.notes,
    student: p.student
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Mensalidades</h1>
          <p className="text-sm text-slate-600 mt-0.5">Controle pagamentos e marque como pago.</p>
        </div>
        <FormNovaMensalidade alunos={alunos} />
      </div>

      <ListaMensalidades initialPayments={paymentsJson} />
    </div>
  );
}
