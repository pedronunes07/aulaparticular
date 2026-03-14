import Link from "next/link";

export default function HomePage() {
  return (
    <div className="min-h-[calc(100vh-10rem)] flex flex-col items-center gap-12 py-16 bg-english-soft bg-english-pattern">
      <div className="max-w-2xl text-center space-y-6">
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-english-navy tracking-tight">
          Aulas de Inglês
        </h1>
        <p className="text-slate-600 text-lg leading-relaxed max-w-lg mx-auto">
          Plataforma para o professor gerenciar alunos, materiais, agenda e mensalidades.
          Área dedicada para o aluno acompanhar aulas e pagamentos.
        </p>
      </div>

      <Link
        href="/login"
        className="btn-primary px-12 py-4 text-base rounded-2xl shadow-lg shadow-english-blue/20 hover:shadow-xl hover:shadow-english-blue/25 transition-all duration-300"
      >
        Entrar no sistema
      </Link>

      <div className="grid gap-6 sm:grid-cols-3 w-full max-w-4xl mt-6">
        <div className="card-chic p-7 space-y-4 border-l-4 border-english-blue">
          <div className="h-14 w-14 rounded-2xl bg-english-blue/10 text-english-blue flex items-center justify-center text-2xl font-bold">
            👩‍🏫
          </div>
          <h2 className="font-display font-bold text-english-navy text-lg">Professor</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Cadastre alunos, registre aulas, envie materiais e controle mensalidades.
          </p>
        </div>
        <div className="card-chic p-7 space-y-4 border-l-4 border-english-amber">
          <div className="h-14 w-14 rounded-2xl bg-english-amber/10 text-english-amber flex items-center justify-center text-2xl font-bold">
            📚
          </div>
          <h2 className="font-display font-bold text-english-navy text-lg">Aluno</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Acesse materiais, veja o histórico de aulas e acompanhe sua mensalidade.
          </p>
        </div>
        <div className="card-chic p-7 space-y-4 border-l-4 border-emerald-600">
          <div className="h-14 w-14 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center text-2xl font-bold">
            🔒
          </div>
          <h2 className="font-display font-bold text-english-navy text-lg">Seguro</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Login com senha criptografada. Acesso separado para professor e aluno.
          </p>
        </div>
      </div>
    </div>
  );
}
