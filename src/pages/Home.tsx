import { Link } from "react-router-dom";
import { buttonClass } from "../components/Button";
import LessonList from "../components/LessonList";
import Mural from "../components/Mural";
import { muralPieces } from "../data/mural";
import { useProgress } from "../state/progress";

function Invitation() {
  const pieces = muralPieces(useProgress().state.lessonProgress);
  const next = pieces.find((p) => p.state === "next")?.lesson;
  const done = pieces.filter((p) => p.state === "done").length;

  return (
    <div className="px-4 pt-5 sm:px-6 lg:px-0">
      <h1 className="text-3xl leading-tight font-extrabold">
        {done === 0
          ? "Aprenda a programar, peça por peça"
          : next
            ? `${done} de ${pieces.length} peças assentadas`
            : "Seu mural está completo"}
      </h1>
      <p className="mt-1 mb-4 text-soft">
        {next ? "Cada lição concluída assenta um azulejo no seu mural." : "Você concluiu todas as lições. Que tal revisar com os flashcards?"}
      </p>
      <Link
        to={next ? `/licao/${next.id}` : "/praticar/flashcards"}
        className={`${buttonClass()} w-full justify-between! text-left`}
      >
        {next ? `${done === 0 ? "Começar" : "Continuar"}: ${next.title}` : "Revisar com flashcards"}
        <svg viewBox="0 0 12 14" aria-hidden className="w-3 shrink-0" fill="currentColor">
          <path d="M0 0L12 7L0 14Z" />
        </svg>
      </Link>
    </div>
  );
}

export default function Home() {
  return (
    <main className="mx-auto max-w-6xl lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-14 lg:px-6 lg:pt-6">
      <div className="mx-auto max-w-xl lg:sticky lg:top-20 lg:mx-0 lg:self-start">
        <Mural />
        <Invitation />
      </div>
      <div className="mx-auto max-w-xl px-4 pt-10 sm:px-6 lg:mx-0 lg:max-w-none lg:px-0 lg:pt-0">
        <LessonList />
        <footer className="pt-12 pb-6 text-sm text-muted">
          Sintaxe baseada no{" "}
          <a
            href="https://univali-lite.github.io/Portugol-Studio/"
            target="_blank"
            rel="noreferrer"
            className="underline hover:text-night"
          >
            Portugol Studio
          </a>{" "}
          (UNIVALI). Projeto de estudo independente, sem vínculo oficial.
        </footer>
      </div>
    </main>
  );
}
