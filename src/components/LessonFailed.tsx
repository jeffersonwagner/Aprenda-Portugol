import type { Lesson } from "../types";
import Button from "./Button";
import Tile from "./Tile";

interface LessonFailedProps {
  lesson: Lesson;
  onRetry: () => void;
  onExit: () => void;
}

export default function LessonFailed({ lesson, onRetry, onExit }: LessonFailedProps) {
  return (
    <main className="mx-auto flex min-h-svh max-w-md flex-col justify-center px-4 py-8 sm:px-6">
      <Tile unitId={lesson.unitId} state="wrong" className="mb-6 w-28 motion-safe:animate-shake" />
      <h1 className="text-3xl leading-tight font-extrabold">As tentativas acabaram</h1>
      <p className="mt-1 mb-6 text-lg text-soft">
        Tente a lição de novo. As peças que você já assentou continuam no mural.
      </p>
      <div className="flex flex-col gap-3">
        <Button onClick={onRetry}>Tentar de novo</Button>
        <Button variant="secondary" onClick={onExit}>
          Voltar ao mural
        </Button>
      </div>
    </main>
  );
}
