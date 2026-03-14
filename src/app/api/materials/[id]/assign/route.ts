import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { Role } from "@prisma/client";
import { z } from "zod";

const bodySchema = z.object({ studentIds: z.array(z.string()) });

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireSession(Role.TEACHER);
  } catch {
    return NextResponse.json({ message: "Não autorizado" }, { status: 401 });
  }
  const { id: materialId } = await params;
  const body = await req.json().catch(() => null);
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: "studentIds deve ser um array de IDs" }, { status: 400 });
  }
  const material = await prisma.material.findUnique({ where: { id: materialId } });
  if (!material) {
    return NextResponse.json({ message: "Material não encontrado" }, { status: 404 });
  }
  const { studentIds } = parsed.data;
  await prisma.studentMaterial.deleteMany({ where: { materialId } });
  if (studentIds.length > 0) {
    await prisma.studentMaterial.createMany({
      data: studentIds.map((studentId) => ({ materialId, studentId }))
    });
  }
  const updated = await prisma.material.findUnique({
    where: { id: materialId },
    include: { students: { include: { student: { include: { user: { select: { name: true } } } } } } }
  });
  return NextResponse.json(updated);
}
