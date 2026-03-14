import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { Role } from "@prisma/client";
import { PaymentStatus } from "@prisma/client";
import { Decimal } from "@prisma/client/runtime/library";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireSession(Role.TEACHER);
  } catch {
    return NextResponse.json({ message: "Não autorizado" }, { status: 401 });
  }
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const update: { status?: PaymentStatus; paidDate?: Date | null; amount?: Decimal; dueDate?: Date; notes?: string | null } = {};
  if (body.status === "PAID" || body.status === "PENDING" || body.status === "LATE") {
    update.status = body.status;
    if (body.status === "PAID") update.paidDate = body.paidDate ? new Date(body.paidDate) : new Date();
  }
  if (body.paidDate !== undefined) update.paidDate = body.paidDate ? new Date(body.paidDate) : null;
  if (typeof body.amount === "number") update.amount = new Decimal(body.amount);
  if (body.dueDate) update.dueDate = new Date(body.dueDate);
  if (body.notes !== undefined) update.notes = body.notes || null;
  const payment = await prisma.payment.update({
    where: { id },
    data: update,
    include: { student: { include: { user: { select: { name: true } } } } }
  });
  return NextResponse.json(payment);
}
