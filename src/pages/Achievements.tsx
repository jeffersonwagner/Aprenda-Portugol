import ProgressBar from "../components/ProgressBar";
import Star from "../components/Star";
import { achievementCount, achievements, isEarned } from "../data/achievements";
import { useFlashcardsProgress } from "../state/flashcardsProgress";
import { useProgress } from "../state/progress";

export default function Achievements() {
  const { state: progress } = useProgress();
  const { state: flashcards } = useFlashcardsProgress();
  const sources = { progress, flashcards };
  const earnedTotal = achievements.filter((a) => isEarned(a, sources)).length;

  return (
    <main className="mx-auto max-w-6xl px-4 pt-6 pb-6 sm:px-6">
      <h1 className="text-3xl leading-tight font-extrabold">Conquistas</h1>
      <p className="mb-6 text-soft">
        Você ganhou {earnedTotal} de {achievements.length}.
      </p>

      <ul className="grid gap-x-12 gap-y-6 md:grid-cols-2 lg:grid-cols-3">
        {achievements.map((achievement) => {
          const { id, title, description, target } = achievement;
          const earned = isEarned(achievement, sources);
          const count = achievementCount(achievement, sources);
          return (
            <li key={id} className="flex items-center gap-4">
              <Star filled={earned} label={String(target)} className="w-18" />
              <div className="min-w-0 flex-1">
                <h2 className="text-lg leading-tight font-bold">{title}</h2>
                <p className="leading-snug text-soft">{description}</p>
                {earned ? (
                  <p className="font-bold text-cobalt">Conquistada</p>
                ) : (
                  <div className="mt-1.5 flex items-center gap-3">
                    <ProgressBar label={title} value={count} max={target} />
                    <span className="shrink-0 text-[0.9375rem] font-semibold text-soft tabular-nums">
                      {count} de {target}
                    </span>
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
