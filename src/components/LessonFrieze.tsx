import Tile from "./Tile";

const TILES = 5;

interface LessonFriezeProps {
  unitId: string;
  total: number;
  results: boolean[];
}

/** Uma faixa de azulejos que se completa a cada exercício: no alto no celular, ao lado em telas largas. */
export default function LessonFrieze({ unitId, total, results }: LessonFriezeProps) {
  // Uma lição com um só exercício, como os desafios, preenche a faixa de uma vez
  const perExercise = Math.ceil(TILES / total);

  return (
    <div
      role="progressbar"
      aria-label="Exercícios respondidos"
      aria-valuenow={results.length}
      aria-valuemin={0}
      aria-valuemax={total}
      className="flex w-full max-w-md shrink-0 md:w-20 md:flex-col"
    >
      {Array.from({ length: total * perExercise }, (_, i) => {
        const result = results[Math.floor(i / perExercise)];
        return (
          <div key={i} className={`min-w-0 flex-1 md:flex-none ${result === undefined ? "" : "motion-safe:animate-pop"}`}>
            <Tile unitId={unitId} turn={(i * 3) % 4} state={result === undefined ? "locked" : result ? "done" : "wrong"} />
          </div>
        );
      })}
    </div>
  );
}
