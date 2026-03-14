/** Cria sessão para login demo (sem Prisma). Só usado em API route. */
import { cookies } from "next/headers";
import { SESSION_COOKIE, type SessionPayload } from "./session-cookie";

export async function createSessionForLogin(user: SessionPayload) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, JSON.stringify(user), {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 7
  });
}
