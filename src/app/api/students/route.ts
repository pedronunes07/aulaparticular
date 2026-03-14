import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { Role } from "@prisma/client";
import { hashPassword } from "@/lib/auth";
import { z } from "zod";

const createBody = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6),
  startDate: z.string().optional(),
  monthlyFee: z.optional(z.coerce.number())
});

export async function GET() {
  try {
    await requireSession(Role.TEACHER);
  } catch {
    return NextResponse.json({ message: "Não autorizado" }, { status: 401 });
  }
  const list = await prisma.studentProfile.findMany({
    orderBy: { startDate: "desc" },
    include: {
      user: { select: { id: true, name: true, email: true } },
      _count: { select: { lessons: true, payments: true } }
    }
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
  const { name, email, password, startDate, monthlyFee } = parsed.data;
  const feeValue =
    monthlyFee != null && monthlyFee !== "" && !Number.isNaN(Number(monthlyFee))
      ? Number(monthlyFee)
      : null;

  try {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { message: "Já existe um usuário com este e-mail" },
        { status: 400 }
      );
    }
    const passwordHash = await hashPassword(password);
    const start = startDate ? new Date(startDate) : new Date();
    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: Role.STUDENT,
        mustChangePassword: true,
        studentProfile: {
          create: {
            startDate: start,
            monthlyFee: feeValue
          }
        }
      },
      include: { studentProfile: true }
    });
    return NextResponse.json(user);
  } catch (err) {
    console.error("Erro ao cadastrar aluno:", err);
    const message =
      err instanceof Error ? err.message : "Erro ao cadastrar aluno. Verifique se o banco está configurado.";
    return NextResponse.json({ message }, { status: 500 });
  }
}
