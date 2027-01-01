import { Outlet, useLocation } from "react-router-dom";
import Welcome from "../pages/Welcome";
import { useAuth } from "../state/auth";
import { useFlashcardsProgress } from "../state/flashcardsProgress";
import { useProgress } from "../state/progress";
import { welcome } from "../state/welcome";

/** No primeiro acesso, mostra as boas-vindas no lugar do mural. Quem já tem progresso ou conta não está chegando agora. */
export default function FirstVisit() {
  // Também faz o "Pular", que leva a este mesmo endereço, conferir de novo se a tela já foi vista
  const { pathname } = useLocation();
  const { user } = useAuth();
  const { lessonProgress } = useProgress().state;
  const { results } = useFlashcardsProgress().state;
  const isNew = !user && Object.keys(lessonProgress).length === 0 && Object.keys(results).length === 0;

  return pathname === "/" && isNew && !welcome.isSeen() ? <Welcome firstVisit /> : <Outlet />;
}
