import { useNavigate } from "react-router-dom";
import { muralPieces } from "../data/mural";
import { useProgress } from "../state/progress";
import Tile, { SignatureTile } from "./Tile";

const COLUMNS = 7;

interface MuralProps {
  /** Lição recém-concluída: a peça dela aparece sendo assentada. */
  settling?: string;
}

/** O curso inteiro como um painel de azulejos. A lista de lições, abaixo dele, é o caminho para quem usa teclado ou leitor de tela. */
export default function Mural({ settling }: MuralProps) {
  const navigate = useNavigate();
  const { state } = useProgress();
  const pieces = muralPieces(state.lessonProgress);
  const done = pieces.filter((p) => p.state === "done").length;
  const signatures = COLUMNS - (pieces.length % COLUMNS);

  return (
    <div
      role="img"
      aria-label={`Mural com ${done} de ${pieces.length} peças assentadas`}
      className="grid"
      style={{ gridTemplateColumns: `repeat(${COLUMNS}, 1fr)` }}
    >
      {pieces.map(({ lesson, unit, turn, inverted, state: pieceState }) => {
        const open = !settling && pieceState !== "locked";
        return (
          <div
            key={lesson.id}
            title={settling ? undefined : lesson.title}
            onClick={open ? () => navigate(`/licao/${lesson.id}`) : undefined}
            className={`${open ? "cursor-pointer" : ""} ${lesson.id === settling ? "relative z-10 motion-safe:animate-settle" : ""}`}
          >
            <Tile unitId={unit.id} state={pieceState} turn={turn} inverted={inverted} />
          </div>
        );
      })}
      {Array.from({ length: signatures }, (_, i) => (
        <SignatureTile key={i} />
      ))}
    </div>
  );
}
