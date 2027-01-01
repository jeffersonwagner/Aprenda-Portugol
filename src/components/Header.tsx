import { Link } from "react-router-dom";
import { useAuth } from "../state/auth";
import { useProgress } from "../state/progress";
import { useSyncInfo } from "../state/useSyncInfo";
import TabBar from "./TabBar";
import { SignatureTile } from "./Tile";

export default function Header() {
  const { user } = useAuth();
  const { xp, streak } = useProgress().state;
  const syncFailed = useSyncInfo().status === "error";

  return (
    <header className="sticky top-0 z-20 bg-plaster">
      <div className="mx-auto flex h-14 max-w-6xl items-stretch justify-between gap-4 px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5 text-lg leading-none font-extrabold sm:text-xl">
          <SignatureTile className="w-7" />
          <span className="max-[359px]:sr-only">aprenda portugol</span>
        </Link>
        <TabBar className="hidden items-stretch gap-2 md:flex" />
        <div className="flex items-center gap-4 text-base font-semibold whitespace-nowrap">
          <span title="Dias seguidos com lição concluída">
            {streak} {streak === 1 ? "dia" : "dias"}
            <span className="max-sm:hidden">{streak === 1 ? " seguido" : " seguidos"}</span>
          </span>
          <span title="Pontos de experiência">{xp} XP</span>
          <Link
            to="/conta"
            aria-label={syncFailed ? "Sua conta: progresso não salvo na nuvem" : "Sua conta"}
            title={syncFailed ? "Progresso não salvo na nuvem" : user ? user.email : "Entrar ou criar conta"}
            className={`relative flex h-9 w-9 items-center justify-center font-bold text-white ${
              syncFailed ? "bg-brick" : "bg-cobalt hover:bg-night"
            }`}
          >
            {user ? (
              user.email?.charAt(0).toUpperCase()
            ) : (
              <svg viewBox="0 0 24 24" aria-hidden className="w-5" fill="currentColor">
                <circle cx="12" cy="8" r="5" />
                <path d="M2 24A10 10 0 0 1 22 24Z" />
              </svg>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}
