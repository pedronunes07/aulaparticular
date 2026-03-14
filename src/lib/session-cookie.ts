/** Usado no middleware (Edge). Não importar cookies(), bcrypt ou prisma aqui. */

export const SESSION_COOKIE = "aulaparticular_session";

export type SessionPayload = {
  id: string;
  name: string;
  email: string;
  role: "TEACHER" | "STUDENT";
  mustChangePassword: boolean;
};

export function parseSessionFromCookie(raw: string | undefined): SessionPayload | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as SessionPayload;
    if (parsed.role !== "TEACHER" && parsed.role !== "STUDENT") return null;
    return parsed;
  } catch {
    return null;
  }
}
