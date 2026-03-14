import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { Role } from "@prisma/client";
import { z } from "zod";

const createBody = z.object({
  title: z.string().min(1),
  description: z.string().optional().nullable(),
  classDate: z.string().optional().nullable(),
  filePath: z.string().min(1),
  studentIds: z.array(z.string()).optional()
});

export async function GET() {
  try {
    await requireSession(Role.TEACHER);
  } catch {
    return NextResponse.json({ message: "Não autorizado" }, { status: 401 });
  }
  const list = await prisma.material.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      teacher: { select: { name: true } },
      _count: { select: { students: true } }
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
  const { title, description, classDate, filePath, studentIds } = parsed.data;
  const material = await prisma.material.create({
    data: {
      title,
      description: description || null,
      classDate: classDate ? new Date(classDate) : null,
      filePath,
      teacherId: session.id,
      students: studentIds?.length
        ? {
            create: studentIds.map((studentId) => ({ studentId }))
          }
        : undefined
    },
    include: { teacher: { select: { name: true } } }
  });
  return NextResponse.json(material);
}
