"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Payment = {
  id: string;
  amount: number;
  dueDate: string;
  paidDate: string | null;
  status: string;
  notes: string | null;
  student: { id: string; user: { name: string; email: string } };
};

export default function ListaMensalidades({
  initialPayments
}: {
  initialPayments: Payment[];
}) {
  const router = useRouter();
  const [payments] = useState(initialPayments);
  const [loadingId, setLoadingId] = useState<string | null>(null);

  async function markPaid(id: string) {
    setLoadingId(id);
    try {
      const res = await fetch(`/api/payments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "PAID" })
      });
      if (res.ok) router.refresh();
    } finally {
      setLoadingId(null);
    }
  }

  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50/80 border-b border-slate-200">
            <tr>
              <th className="text-left px-5 py-4 font-semibold text-slate-700">Aluno</th>
              <th className="text-left px-5 py-4 font-semibold text-slate-700">Vencimento</th>
              <th className="text-left px-5 py-4 font-semibold text-slate-700">Valor</th>
              <th className="text-left px-5 py-4 font-semibold text-slate-700">Status</th>
              <th className="text-left px-5 py-4 font-semibold text-slate-700">Ação</th>
            </tr>
          </thead>
          <tbody>
            {payments.length === 0 && (
              <tr>
                <td colSpan={5} className="px-5 py-12 text-center text-slate-500">
                  Nenhuma mensalidade cadastrada. Use o botão &quot;Nova mensalidade&quot; para começar.
                </td>
              </tr>
            )}
            {payments.map((p) => (
              <tr key={p.id} className="border-b border-slate-100 hover:bg-english-blue/10 transition-colors">
                <td className="px-5 py-4">
                  <span className="font-medium text-slate-900">{p.student.user.name}</span>
                  <span className="block text-xs text-slate-500">{p.student.user.email}</span>
                </td>
                <td className="px-5 py-4 text-slate-600">
                  {new Date(p.dueDate).toLocaleDateString("pt-BR")}
                </td>
                <td className="px-5 py-4 font-medium text-slate-900">R$ {p.amount.toFixed(2)}</td>
                <td className="px-5 py-4">
                  <span
                    className={
                      p.status === "PAID"
                        ? "badge-success"
                        : p.status === "LATE"
                          ? "badge-danger"
                          : "badge-warning"
                    }
                  >
                    {p.status === "PAID" ? "Pago" : p.status === "LATE" ? "Atrasado" : "Pendente"}
                  </span>
                </td>
                <td className="px-5 py-4">
                  {p.status !== "PAID" && (
                    <button
                      type="button"
                      onClick={() => markPaid(p.id)}
                      disabled={loadingId === p.id}
                      className="font-medium text-english-blue hover:underline text-sm disabled:opacity-50"
                    >
                      {loadingId === p.id ? "Salvando..." : "Marcar pago"}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
