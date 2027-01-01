import { useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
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
    <div className="mx-auto flex min-h-svh max-w-md flex-col px-6 py-6">
      <h1 className="mb-1 mt-10 text-3xl leading-tight font-extrabold">
        {done ? "Senha alterada" : "Criar nova senha"}
      </h1>

      {done ? (
        <p className="mb-6 text-soft">
          Entre com a nova senha. Por segurança, sua conta foi desconectada de todos os aparelhos.
        </p>
      ) : !token ? (
        <p className="mb-6 text-soft">{EXPIRED_LINK}</p>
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
            className="border-2 border-line bg-white px-4 py-3 outline-none focus:border-cobalt"
          />
          {error && <p className="text-sm font-semibold text-brick">{error}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="mt-2 min-h-12 bg-cobalt px-5 py-2.5 text-lg font-bold text-white transition-colors hover:bg-night disabled:bg-line disabled:text-soft"
          >
            Salvar nova senha
          </button>
        </form>
      )}

      <Link to="/conta" className="mt-6 text-center text-base font-semibold text-cobalt">
        {done ? "Entrar" : "Voltar para o login"}
      </Link>
    </div>
  );
}
