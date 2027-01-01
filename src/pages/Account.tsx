import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import SyncNotice from "../components/SyncNotice";
import { useAuth } from "../state/auth";

type Mode = "login" | "signup" | "forgot";

const TITLES: Record<Mode, string> = {
  login: "Entrar",
  signup: "Criar conta",
  forgot: "Recuperar senha",
};

export default function Account() {
  const navigate = useNavigate();
  const { user, cloudEnabled, signIn, signUp, signOut, requestPasswordReset } = useAuth();

  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  function changeMode(next: Mode) {
    setMode(next);
    setError(null);
    setResetSent(false);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setResetSent(false);
    setSubmitting(true);
    const result =
      mode === "login"
        ? await signIn(email, password)
        : mode === "signup"
          ? await signUp(email, password)
          : await requestPasswordReset(email);
    setSubmitting(false);

    if (result.error) {
      setError(result.error);
      return;
    }
    if (mode === "forgot") {
      setResetSent(true);
      return;
    }
    navigate("/");
  }

  async function handleSignOut() {
    setError(null);
    setSubmitting(true);
    const result = await signOut();
    setSubmitting(false);
    setError(result.error);
  }

  return (
    <div className="mx-auto flex min-h-svh max-w-md flex-col px-6 py-6">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="mb-6 self-start text-2xl text-muted hover:text-night"
        aria-label="Voltar"
      >
        ✕
      </button>

      {user ? (
        <div>
          <h1 className="mb-2 text-3xl leading-tight font-extrabold">Sua conta</h1>
          <p className="mb-4 text-soft">
            Conectado como <span className="font-semibold">{user.email}</span>.
          </p>
          <SyncNotice />
          <button
            type="button"
            onClick={handleSignOut}
            disabled={submitting}
            className="min-h-12 w-full bg-white px-5 py-2.5 text-lg font-bold text-cobalt ring-2 ring-cobalt ring-inset transition-colors hover:bg-sky disabled:text-muted disabled:ring-line"
          >
            Sair da conta
          </button>
          {error && <p className="mt-3 text-base font-semibold text-brick">{error}</p>}
        </div>
      ) : !cloudEnabled ? (
        <div>
          <h1 className="mb-2 text-3xl leading-tight font-extrabold">Sua conta</h1>
          <p className="text-soft">
            A sincronização na nuvem ainda não foi configurada neste app. Seu progresso
            está sendo salvo apenas neste navegador.
          </p>
        </div>
      ) : (
        <div>
          <h1 className="mb-1 text-3xl leading-tight font-extrabold">
            {TITLES[mode]}
          </h1>
          <p className="mb-6 text-soft">
            {mode === "forgot"
              ? "Informe o e-mail da sua conta. Vamos enviar um link para você criar uma nova senha."
              : "Crie uma conta para salvar seu progresso na nuvem e acessá-lo de qualquer aparelho."}
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <input
              type="email"
              required
              placeholder="E-mail"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="border-2 border-line bg-white px-4 py-3 outline-none focus:border-cobalt"
            />
            {mode !== "forgot" && (
              <input
                type="password"
                required
                minLength={mode === "signup" ? 8 : undefined}
                placeholder={mode === "signup" ? "Senha (mín. 8 caracteres)" : "Senha"}
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="border-2 border-line bg-white px-4 py-3 outline-none focus:border-cobalt"
              />
            )}
            {mode === "login" && (
              <button
                type="button"
                onClick={() => changeMode("forgot")}
                className="self-end text-base font-semibold text-cobalt"
              >
                Esqueci minha senha
              </button>
            )}

            {error && <p className="text-sm font-semibold text-brick">{error}</p>}
            {resetSent && (
              <p role="status" className="text-sm font-semibold text-cobalt">
                Se este e-mail tiver uma conta, o link chega em alguns minutos. Olhe também a caixa de
                spam. O link vale por 1 hora.
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 min-h-12 bg-cobalt px-5 py-2.5 text-lg font-bold text-white transition-colors hover:bg-night disabled:bg-line disabled:text-soft"
            >
              {mode === "forgot" ? "Enviar link" : TITLES[mode]}
            </button>
          </form>

          <button
            type="button"
            onClick={() => changeMode(mode === "login" ? "signup" : "login")}
            className="mt-4 w-full text-center text-base font-semibold text-cobalt"
          >
            {mode === "login"
              ? "Não tem conta? Criar uma"
              : mode === "signup"
                ? "Já tem conta? Entrar"
                : "Voltar para o login"}
          </button>

          <button
            type="button"
            onClick={() => navigate(-1)}
            className="mt-6 w-full text-center text-base font-semibold text-muted hover:text-night"
          >
            Continuar sem conta
          </button>
        </div>
      )}

      <Link
        to="/privacidade"
        className="mt-6 text-center text-base text-muted underline hover:text-night"
      >
        Como cuidamos dos seus dados
      </Link>
    </div>
  );
}
