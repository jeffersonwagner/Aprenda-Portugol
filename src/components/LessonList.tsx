import { Link } from "react-router-dom";
import { muralPieces, type Piece } from "../data/mural";
import { units } from "../data/units";
import { useProgress } from "../state/progress";
import Star from "./Star";
import Tile from "./Tile";

function LessonRow({ piece, stars }: { piece: Piece; stars: number }) {
  const { lesson, unit, turn, inverted, state } = piece;
  const row = (
    <>
      <Tile unitId={unit.id} state={state} turn={turn} inverted={inverted} className="w-18 shrink-0" />
      <span className="min-w-0 flex-1">
        <span className="block text-lg leading-tight font-semibold">
          {lesson.title}
          {state === "locked" && <span className="sr-only"> (bloqueada até concluir a lição anterior)</span>}
        </span>
        <span className={`line-clamp-2 text-[0.9375rem] leading-tight ${state === "locked" ? "" : "text-soft"}`}>
          {lesson.description}
        </span>
      </span>
      {state === "done" && (
        <span role="img" aria-label={`${stars} de 3 estrelas`} className="flex gap-0.5 self-center">
          {[1, 2, 3].map((n) => (
            <Star key={n} filled={n <= stars} className="w-4" />
          ))}
        </span>
      )}
    </>
  );
  const layout = "flex min-h-18 items-center gap-4 pr-3";
  if (state === "locked") return <div title="Abre depois da lição anterior" className={`${layout} text-muted`}>{row}</div>;
  return (
    <Link to={`/licao/${lesson.id}`} className={`${layout} transition-colors hover:bg-white ${state === "next" ? "bg-white" : ""}`}>
      {row}
    </Link>
  );
}

/** As lições de cada unidade, com as peças do mural formando uma coluna. */
export default function LessonList() {
  const { lessonProgress } = useProgress().state;
  const pieces = muralPieces(lessonProgress);

  return (
    <div className="flex flex-col gap-10">
      {units.map((unit) => {
        const own = pieces.filter((p) => p.unit.id === unit.id);
        const done = own.filter((p) => p.state === "done").length;
        return (
          <section key={unit.id} aria-labelledby={`unidade-${unit.id}`}>
            <div className="mb-3 flex items-end justify-between gap-4">
              <div>
                <h2 id={`unidade-${unit.id}`} className="text-2xl leading-tight font-extrabold">
                  {unit.title}
                </h2>
                <p className="text-soft">{unit.description}</p>
              </div>
              <span className="shrink-0 font-semibold text-soft tabular-nums">
                {done} de {own.length}
              </span>
            </div>
            <ul>
              {own.map((piece) => (
                <li key={piece.lesson.id}>
                  <LessonRow piece={piece} stars={lessonProgress[piece.lesson.id]?.stars ?? 0} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
