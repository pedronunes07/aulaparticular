"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      let message = "Não foi possível entrar. Tente novamente.";
      if (!res.ok) {
        try {
          const data = await res.json();
          if (data?.message) message = data.message;
        } catch {
          const text = await res.text();
          if (text && text.length < 200) message = text;
        }
        throw new Error(message);
      }
      const data = (await res.json()) as {
        role: "TEACHER" | "STUDENT";
        mustChangePassword: boolean;
      };

      if (data.mustChangePassword) {
        router.push("/trocar-senha");
        return;
      }

      if (data.role === "TEACHER") {
        router.push("/professor");
      } else {
        router.push("/aluno");
      }
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Erro ao fazer login");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[calc(100vh-10rem)] flex items-center justify-center px-4 py-14 bg-english-hero bg-english-pattern">
      <div className="w-full max-w-md">
        <div className="card-chic rounded-3xl p-9 space-y-7 border border-white/40 shadow-2xl shadow-english-navy/15">
          <div className="text-center space-y-4">
            <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-english-blue to-english-navy text-white text-2xl font-bold shadow-lg shadow-english-blue/30 ring-2 ring-english-amber/30">
              EN
            </div>
            <h1 className="font-display text-2xl font-bold text-english-navy tracking-tight">
              Entrar
            </h1>
            <p className="text-sm text-slate-600">
              E-mail e senha fornecidos pelo professor.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="email" className="label">
                E-mail
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                className="input"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div>
              <label htmlFor="password" className="label">
                Senha
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                className="input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {error && (
              <div className="rounded-xl bg-red-50 border border-red-200/80 px-4 py-3 text-sm text-red-700 font-medium">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="btn-primary w-full py-3.5 text-base rounded-xl"
              disabled={loading}
            >
              {loading ? "Entrando..." : "Entrar"}
            </button>
          </form>

          <div className="rounded-xl bg-english-cream/90 border border-english-amber/20 px-4 py-3.5 text-center">
            <p className="text-xs text-slate-600 mb-1 font-medium">Acesso de teste</p>
            <p className="text-sm font-semibold text-english-navy">
              admin@example.com <span className="text-english-amber">/</span> admin123
            </p>
          </div>
        </div>

        <p className="mt-8 text-center">
          <Link
            href="/"
            className="text-sm font-medium text-white/95 hover:text-white transition-colors inline-flex items-center gap-1"
          >
            ← Voltar ao início
          </Link>
        </p>
      </div>
    </div>
  );
}
