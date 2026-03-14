import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { prisma } from "./prisma";
import { Role } from "@prisma/client";
import { SESSION_COOKIE } from "./session-cookie";

export { SESSION_COOKIE } from "./session-cookie";

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  mustChangePassword: boolean;
};

export async function hashPassword(password: string) {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export async function createSession(user: SessionUser) {
  const cookieStore = await cookies();
  const value = JSON.stringify(user);
  cookieStore.set(SESSION_COOKIE, value, {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 7
  });
}

export async function destroySession() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export async function getSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE)?.value;
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as SessionUser;
    return parsed;
  } catch {
    return null;
  }
}

export async function requireSession(role?: Role) {
  const session = await getSession();
  if (!session) {
    throw new Error("UNAUTHORIZED");
  }
  if (role && session.role !== role) {
    throw new Error("FORBIDDEN");
  }
  return session;
}

export async function seedInitialTeacher() {
  const existing = await prisma.user.findFirst({
    where: { role: Role.TEACHER }
  });
  if (existing) return;

  const passwordHash = await hashPassword("admin123");
  await prisma.user.create({
    data: {
      name: "Professor Admin",
      email: "admin@example.com",
      role: Role.TEACHER,
      passwordHash,
      mustChangePassword: false
    }
  });
}

