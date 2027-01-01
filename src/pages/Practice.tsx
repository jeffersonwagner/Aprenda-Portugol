import { Link } from "react-router-dom";
import Tile from "../components/Tile";
import { flashcards } from "../data/flashcards";
import { units } from "../data/units";
import { useFlashcardsProgress } from "../state/flashcardsProgress";

export default function Practice() {
  const { state, masteredCount } = useFlashcardsProgress();
  const mastered = masteredCount(flashcards.map((c) => c.id));

  return (
    <main className="mx-auto max-w-xl px-4 pt-6 pb-6 sm:px-6">
      <h1 className="text-3xl leading-tight font-extrabold">Praticar</h1>
      <p className="mb-6 text-soft">Revise no seu ritmo. Aqui nada altera o mural.</p>

      <Link to="/praticar/flashcards" className="group block bg-white transition-colors hover:bg-sky">
        <div className="grid grid-cols-5">
          {units.slice(3, 8).map((unit, i) => (
            <Tile key={unit.id} unitId={unit.id} state="done" turn={i} inverted={i % 2 === 1} />
          ))}
        </div>
        <div className="p-4">
          <h2 className="text-2xl leading-tight font-extrabold">Flashcards</h2>
          <p className="mt-1 mb-3 text-soft">Leia o problema, pense na solução, vire a carta e compare.</p>
          <p className="font-semibold">
            {mastered} de {flashcards.length} dominados, {state.totalScore} pontos
          </p>
        </div>
      </Link>
    </main>
  );
}
