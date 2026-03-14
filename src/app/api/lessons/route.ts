import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { Role } from "@prisma/client";
import { z } from "zod";

const createBody = z.object({
  studentId: z.string().min(1),
  date: z.string().min(1),
  materialId: z.string().optional().nullable(),
  notes: z.string().optional().nullable()
});

export async function GET(req: NextRequest) {
  try {
    await requireSession(Role.TEACHER);
  } catch {
    return NextResponse.json({ message: "Não autorizado" }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const studentId = searchParams.get("studentId");
  const from = searchParams.get("from");
  const to = searchParams.get("to");
  const where: Record<string, unknown> = {};
  if (studentId) where.studentId = studentId;
  if (from || to) {
    where.date = {};
    if (from) (where.date as Record<string, Date>).gte = new Date(from);
    if (to) (where.date as Record<string, Date>).lte = new Date(to);
  }
  const list = await prisma.lesson.findMany({
    where,
    orderBy: { date: "desc" },
    include: {
      student: { include: { user: { select: { name: true, email: true } } } },
      material: { select: { id: true, title: true } },
      teacher: { select: { id: true, name: true } }
    }
  });
  return NextResponse.json(list);
}

export async function POST(req: NextRequest) {
  let session;
  try {
    session = await requireSession(Role.TEACHER);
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
  const { studentId, date, materialId, notes } = parsed.data;
  const student = await prisma.studentProfile.findUnique({ where: { id: studentId } });
  if (!student) {
    return NextResponse.json({ message: "Aluno não encontrado" }, { status: 400 });
  }
  const lesson = await prisma.lesson.create({
    data: {
      studentId,
      teacherId: session.id,
      date: new Date(date),
      materialId: materialId || null,
      notes: notes || null
    },
    include: {
      student: { include: { user: { select: { name: true } } } },
      material: { select: { title: true } }
    }
  });
  return NextResponse.json(lesson);
}
