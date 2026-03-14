import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { Role } from "@prisma/client";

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
  const update: { date?: Date; materialId?: string | null; notes?: string | null } = {};
  if (body.date) update.date = new Date(body.date);
  if (body.materialId !== undefined) update.materialId = body.materialId || null;
  if (body.notes !== undefined) update.notes = body.notes || null;
  const lesson = await prisma.lesson.update({
    where: { id },
    data: update,
    include: {
      student: { include: { user: { select: { name: true } } } },
      material: { select: { title: true } }
    }
  });
  return NextResponse.json(lesson);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireSession(Role.TEACHER);
  } catch {
    return NextResponse.json({ message: "Não autorizado" }, { status: 401 });
  }
  const { id } = await params;
  await prisma.lesson.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
