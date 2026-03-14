import { NextRequest, NextResponse } from "next/server";
import { createSessionForLogin } from "@/lib/session-create";

const DEMO_EMAIL = "admin@example.com";
const DEMO_PASSWORD = "admin123";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const email = (body?.email as string | undefined)?.trim?.();
  const password = body?.password as string | undefined;

  if (!email || !password) {
    return NextResponse.json({ message: "Preencha e-mail e senha." }, { status: 400 });
  }

  // Modo demo: funciona SEM banco e SEM prisma generate (admin@example.com / admin123)
  if (email.toLowerCase() === DEMO_EMAIL && password === DEMO_PASSWORD) {
    await createSessionForLogin({
      id: "demo-teacher",
      name: "Professor Admin",
      email: DEMO_EMAIL,
      role: "TEACHER",
      mustChangePassword: false
    });
    return NextResponse.json({ role: "TEACHER", mustChangePassword: false });
  }

  // Login com banco: carrega Prisma só aqui (evita erro se prisma generate não foi rodado)
  try {
    const { prisma } = await import("@/lib/prisma");
    const { createSession, seedInitialTeacher, verifyPassword } = await import("@/lib/auth");

    await seedInitialTeacher();
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return NextResponse.json({ message: "E-mail ou senha incorretos." }, { status: 401 });
    }
    const ok = await verifyPassword(password, user.passwordHash);
    if (!ok) {
      return NextResponse.json({ message: "E-mail ou senha incorretos." }, { status: 401 });
    }
    await createSession({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      mustChangePassword: user.mustChangePassword
    });
    return NextResponse.json({
      role: user.role,
      mustChangePassword: user.mustChangePassword
    });
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json(
      {
        message:
          "E-mail ou senha incorretos. Para testar sem banco, use admin@example.com / admin123"
      },
      { status: 500 }
    );
  }
}
