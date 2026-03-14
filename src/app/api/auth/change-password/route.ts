import { NextRequest, NextResponse } from "next/server";
import { hashPassword, requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const session = await requireSession();

  const body = await req.json().catch(() => null);
  const newPassword = body?.newPassword as string | undefined;

  if (!newPassword || newPassword.length < 6) {
    return NextResponse.json(
      { message: "Senha muito curta (mínimo 6 caracteres)" },
      { status: 400 }
    );
  }

  const passwordHash = await hashPassword(newPassword);

  await prisma.user.update({
    where: { id: session.id },
    data: {
      passwordHash,
      mustChangePassword: false
    }
  });

  return NextResponse.json({ ok: true, role: session.role });
}

