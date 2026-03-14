import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_COOKIE, parseSessionFromCookie } from "@/lib/session-cookie";

const publicPaths = ["/", "/login"];
const authPaths = ["/login"];
const teacherPaths = ["/professor"];
const studentPaths = ["/aluno"];
const changePasswordPath = "/trocar-senha";

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const raw = req.cookies.get(SESSION_COOKIE)?.value;
  const session = parseSessionFromCookie(raw);

  const isPublic = publicPaths.some((p) => p === pathname || pathname.startsWith(p + "/"));
  const isLogin = pathname.startsWith("/login");
  const isTrocarSenha = pathname.startsWith(changePasswordPath);
  const isProfessor = pathname.startsWith("/professor");
  const isAluno = pathname.startsWith("/aluno");

  if (session) {
    if (session.mustChangePassword && !isTrocarSenha) {
      return NextResponse.redirect(new URL(changePasswordPath, req.url));
    }
    if (isLogin) {
      const dest = session.role === "TEACHER" ? "/professor" : "/aluno";
      return NextResponse.redirect(new URL(dest, req.url));
    }
    if (isProfessor && session.role !== "TEACHER") {
      return NextResponse.redirect(new URL("/aluno", req.url));
    }
    if (isAluno && session.role !== "STUDENT") {
      return NextResponse.redirect(new URL("/professor", req.url));
    }
    return NextResponse.next();
  }

  if (isLogin || pathname === "/") return NextResponse.next();
  if (isProfessor || isAluno || isTrocarSenha) {
    return NextResponse.redirect(new URL("/login", req.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/professor/:path*", "/aluno/:path*", "/login", "/trocar-senha", "/"]
};
