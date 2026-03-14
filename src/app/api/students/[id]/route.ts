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
  const profile = await prisma.studentProfile.findUnique({
    where: { id },
    include: {
      user: true,
      lessons: { orderBy: { date: "desc" }, take: 20, include: { material: true } },
      payments: { orderBy: { dueDate: "desc" }, take: 12 },
      materials: { include: { material: true } }
    }
  });
  if (!profile) {
    return NextResponse.json({ message: "Aluno não encontrado" }, { status: 404 });
  }
  return NextResponse.json(profile);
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
  const profile = await prisma.studentProfile.findUnique({ where: { id }, include: { user: true } });
  if (!profile) {
    return NextResponse.json({ message: "Aluno não encontrado" }, { status: 404 });
  }
  const updateUser: { name?: string; email?: string } = {};
  if (typeof body.name === "string" && body.name.trim()) updateUser.name = body.name.trim();
  if (typeof body.email === "string" && body.email.trim()) updateUser.email = body.email.trim();
  const updateProfile: { status?: "ACTIVE" | "INACTIVE"; monthlyFee?: number | null } = {};
  if (body.status === "ACTIVE" || body.status === "INACTIVE") updateProfile.status = body.status;
  if (typeof body.monthlyFee === "number" || body.monthlyFee === null) updateProfile.monthlyFee = body.monthlyFee;
  if (Object.keys(updateUser).length) {
    await prisma.user.update({ where: { id: profile.userId }, data: updateUser });
  }
  if (Object.keys(updateProfile).length) {
    await prisma.studentProfile.update({ where: { id }, data: updateProfile });
  }
  const updated = await prisma.studentProfile.findUnique({
    where: { id },
    include: { user: true }
  });
  return NextResponse.json(updated);
}
