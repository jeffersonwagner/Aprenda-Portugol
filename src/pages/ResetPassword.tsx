import { useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { accentShadow } from "../lib/style";
import { EXPIRED_LINK } from "../lib/authErrors";
import { useAuth } from "../state/auth";

/** Destino do link enviado por e-mail: chega com ?token=… ou, se o link não vale mais, com ?error=… */
export default function ResetPassword() {
  const { resetPassword } = useAuth();
  const token = useSearchParams()[0].get("token");

  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    setError(null);
    setSubmitting(true);
    const result = await resetPassword(token, password);
    setSubmitting(false);
    setError(result.error);
    setDone(result.error === null);
  }

  return (
    <div className="mx-auto flex min-h-svh max-w-md flex-col bg-slate-50 px-6 py-6">
      <h1 className="mb-1 mt-10 text-2xl font-extrabold text-slate-800">
        {done ? "Senha alterada" : "Criar nova senha"}
      </h1>

      {done ? (
        <p className="mb-6 text-slate-500">
          Entre com a nova senha. Por segurança, sua conta foi desconectada de todos os aparelhos.
        </p>
      ) : !token ? (
        <p className="mb-6 text-slate-500">{EXPIRED_LINK}</p>
      ) : (
        <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-3">
          <input
            type="password"
            required
            minLength={8}
            maxLength={128}
            placeholder="Nova senha (mín. 8 caracteres)"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="rounded-xl border-2 border-slate-200 px-4 py-3 outline-none focus:border-brand-teal"
          />
          {error && <p className="text-sm font-semibold text-brand-rose">{error}</p>}
          <button
            type="submit"
            disabled={submitting}
            style={accentShadow("#0f766e")}
            className="btn-3d mt-2 rounded-2xl bg-brand-teal py-3 font-extrabold text-white disabled:opacity-60"
          >
            Salvar nova senha
          </button>
        </form>
      )}

      <Link to="/conta" className="mt-6 text-center text-sm font-semibold text-brand-indigo">
        {done ? "Entrar" : "Voltar para o login"}
      </Link>
    </div>
  );
}
