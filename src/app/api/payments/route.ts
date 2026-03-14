import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { Role } from "@prisma/client";
import { z } from "zod";
import { Decimal } from "@prisma/client/runtime/library";

const createBody = z.object({
  studentId: z.string().min(1),
  amount: z.number().positive(),
  dueDate: z.string().min(1),
  notes: z.string().optional().nullable()
});

export async function GET(req: NextRequest) {
  let session;
  try {
    session = await requireSession();
  } catch {
    return NextResponse.json({ message: "Não autorizado" }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const studentId = searchParams.get("studentId");
  if (session.role === Role.STUDENT) {
    const profile = await prisma.studentProfile.findUnique({
      where: { userId: session.id }
    });
    if (!profile) return NextResponse.json([]);
    const list = await prisma.payment.findMany({
      where: { studentId: profile.id },
      orderBy: { dueDate: "desc" },
      include: { student: { include: { user: { select: { name: true } } } } }
    });
    return NextResponse.json(list);
  }
  const where = studentId ? { studentId } : {};
  const list = await prisma.payment.findMany({
    where,
    orderBy: { dueDate: "desc" },
    include: { student: { include: { user: { select: { name: true, email: true } } } } }
  });
  return NextResponse.json(list);
}

export async function POST(req: NextRequest) {
  try {
    await requireSession(Role.TEACHER);
  } catch {
    return NextResponse.json({ message: "Não autorizado" }, { status: 401 });
  }
  const body = await req.json().catch(() => null);
  const parsed = createBody.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { message: "Dados inválidos", errors: parsed.error.flatten() },
      { status: 400 }
    );
  }
  const { studentId, amount, dueDate, notes } = parsed.data;
  const student = await prisma.studentProfile.findUnique({ where: { id: studentId } });
  if (!student) {
    return NextResponse.json({ message: "Aluno não encontrado" }, { status: 400 });
  }
  const payment = await prisma.payment.create({
    data: {
      studentId,
      amount: new Decimal(amount),
      dueDate: new Date(dueDate),
      notes: notes || null
    },
    include: { student: { include: { user: { select: { name: true } } } } }
  });
  return NextResponse.json(payment);
}
