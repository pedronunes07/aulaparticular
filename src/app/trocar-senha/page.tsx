"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function TrocarSenhaPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (password !== confirm) {
      setError("As senhas não conferem.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newPassword: password })
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || "Falha ao trocar senha");
      }
      const data = (await res.json()) as {
        role: "TEACHER" | "STUDENT";
      };
      if (data.role === "TEACHER") {
        router.push("/professor");
      } else {
        router.push("/aluno");
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Erro ao trocar senha");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[calc(100vh-10rem)] flex items-center justify-center px-4 py-12 bg-english-soft">
      <div className="card-chic w-full max-w-md p-8 space-y-6">
        <div className="space-y-2 text-center">
          <h1 className="font-display text-2xl font-bold text-english-navy tracking-tight">Definir nova senha</h1>
          <p className="text-sm text-slate-600">
            Por segurança, crie uma nova senha de acesso (mínimo 6 caracteres).
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="label">Nova senha</label>
            <input
              type="password"
              autoComplete="new-password"
              className="input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>
          <div>
            <label className="label">Confirmar nova senha</label>
            <input
              type="password"
              autoComplete="new-password"
              className="input"
              placeholder="••••••••"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
              minLength={6}
            />
          </div>

          {error && (
            <div className="rounded-xl bg-red-50 border border-red-100 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <button type="submit" className="btn-primary w-full py-3" disabled={loading}>
            {loading ? "Salvando..." : "Salvar nova senha"}
          </button>
        </form>
      </div>
    </div>
  );
}
