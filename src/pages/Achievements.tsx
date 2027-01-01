import ProgressBar from "../components/ProgressBar";
import { achievementCount, achievements, isEarned } from "../data/achievements";
import { useFlashcardsProgress } from "../state/flashcardsProgress";
import { useProgress } from "../state/progress";

export default function Achievements() {
  const { state: progress } = useProgress();
  const { state: flashcards } = useFlashcardsProgress();
  const sources = { progress, flashcards };
  const earnedTotal = achievements.filter((a) => isEarned(a, sources)).length;

  return (
    <main className="mx-auto max-w-md px-4 pt-8 pb-6 sm:px-6">
      <h1 className="mb-1 text-2xl font-extrabold text-slate-800">Conquistas</h1>
      <p className="mb-6 text-slate-500">
        Você ganhou {earnedTotal} de {achievements.length}.
      </p>

      <ul className="flex flex-col gap-3">
        {achievements.map((achievement) => {
          const { id, icon, title, description, target } = achievement;
          const earned = isEarned(achievement, sources);
          const count = achievementCount(achievement, sources);
          return (
            <li
              key={id}
              className={`flex items-center gap-4 rounded-2xl border-2 bg-white p-4 ${
                earned ? "border-amber-300" : "border-slate-200"
              }`}
            >
              <span
                aria-hidden
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-2xl ${
                  earned ? "bg-amber-100" : "bg-slate-100 opacity-50 grayscale"
                }`}
              >
                {icon}
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="font-bold text-slate-800">{title}</h2>
                <p className="text-sm text-slate-500">{description}</p>
                {earned ? (
                  <p className="mt-1 text-sm font-bold text-amber-700">Conquistada ✓</p>
                ) : (
                  <div className="mt-2 flex items-center gap-3">
                    <ProgressBar value={count} max={target} />
                    <span className="shrink-0 text-sm font-semibold text-slate-500 tabular-nums">
                      {count}/{target}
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
