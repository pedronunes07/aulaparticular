import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { Role } from "@prisma/client";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireSession(Role.TEACHER);
  } catch {
    return NextResponse.json({ message: "Não autorizado" }, { status: 401 });
  }
  const { id } = await params;
  const material = await prisma.material.findUnique({
    where: { id },
    include: {
      teacher: { select: { name: true } },
      students: { include: { student: { include: { user: { select: { name: true, email: true } } } } } }
    }
  });
  if (!material) {
    return NextResponse.json({ message: "Material não encontrado" }, { status: 404 });
  }
  return NextResponse.json(material);
}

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
  const update: { title?: string; description?: string | null; classDate?: Date | null; filePath?: string } = {};
  if (typeof body.title === "string" && body.title.trim()) update.title = body.title.trim();
  if (body.description !== undefined) update.description = body.description || null;
  if (body.classDate !== undefined) update.classDate = body.classDate ? new Date(body.classDate) : null;
  if (typeof body.filePath === "string") update.filePath = body.filePath;
  const material = await prisma.material.update({
    where: { id },
    data: update
  });
  return NextResponse.json(material);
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
  await prisma.material.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
