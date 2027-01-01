import type { Achievement } from "../data/achievements";
import type { Lesson } from "../types";
import Button from "./Button";
import Mural from "./Mural";
import NewAchievements from "./NewAchievements";
import Star from "./Star";

interface LessonCompleteProps {
  lesson: Lesson;
  stars: number;
  xpGained: number;
  correctCount: number;
  newAchievements: Achievement[];
  onContinue: () => void;
}

export default function LessonComplete({
  lesson,
  stars,
  xpGained,
  correctCount,
  newAchievements,
  onContinue,
}: LessonCompleteProps) {
  return (
    <main className="mx-auto flex min-h-svh max-w-5xl flex-col overflow-x-clip md:flex-row md:items-center md:gap-12 md:px-6">
      <div className="w-full max-w-xl self-center md:flex-1">
        <Mural settling={lesson.id} />
      </div>
      <div className="mx-auto w-full max-w-xl flex-1 px-4 py-6 sm:px-6 md:px-0">
        <div role="img" aria-label={`${stars} de 3 estrelas`} className="mb-3 flex gap-1.5">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className={n <= stars ? "motion-safe:animate-pop" : ""}
              style={{ animationDelay: `${0.8 + n * 0.12}s` }}
            >
              <Star filled={n <= stars} className="w-11" />
            </div>
          ))}
        </div>
        <h1 className="text-3xl leading-tight font-extrabold">Lição concluída!</h1>
        <p className="mt-1 mb-5 text-lg text-soft">
          Você acertou {correctCount} de {lesson.exercises.length}{" "}
          {lesson.exercises.length === 1 ? "exercício" : "exercícios"} e ganhou {xpGained} XP.
        </p>
        <div className={newAchievements.length > 0 ? "mb-5" : ""}>
          <NewAchievements achievements={newAchievements} />
        </div>
        <Button onClick={onContinue} className="w-full">
          Voltar ao mural
        </Button>
      </div>
    </main>
  );
}
