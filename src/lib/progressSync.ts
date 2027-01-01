import type { FlashcardResult, FlashcardsState, LessonProgress, ProgressState } from "../types";
import { daysBetween } from "./streak";
import type { StoreConfig } from "./syncedStore";

function mergeStreak(a: ProgressState, b: ProgressState): Pick<ProgressState, "streak" | "lastActiveDate"> {
  const [older, newer] = (a.lastActiveDate ?? "") <= (b.lastActiveDate ?? "") ? [a, b] : [b, a];
  const { lastActiveDate } = newer;
  if (older.lastActiveDate === null || lastActiveDate === null) return { streak: newer.streak, lastActiveDate };
  const gap = daysBetween(older.lastActiveDate, lastActiveDate);
  return { streak: gap <= 1 ? Math.max(newer.streak, older.streak + gap) : newer.streak, lastActiveDate };
}

/** Progresso da trilha: fica com o melhor de cada lado. */
export const progressStore: StoreConfig<ProgressState> = {
  storageKey: "aprenda-portugol:progress",
  table: "lesson_progress",
  empty: { xp: 0, streak: 0, bestStreak: 0, lastActiveDate: null, lessonProgress: {} },

  merge(local, other) {
    const lessonProgress: Record<string, LessonProgress> = { ...local.lessonProgress };
    for (const [id, theirs] of Object.entries(other.lessonProgress)) {
      const ours = lessonProgress[id];
      lessonProgress[id] = ours
        ? {
            completed: ours.completed || theirs.completed,
            stars: Math.max(ours.stars, theirs.stars) as LessonProgress["stars"],
            bestScore: Math.max(ours.bestScore, theirs.bestScore),
          }
        : theirs;
    }
    const streaks = mergeStreak(local, other);
    return {
      xp: Math.max(local.xp, other.xp),
      ...streaks,
      bestStreak: Math.max(local.bestStreak, other.bestStreak, local.streak, other.streak, streaks.streak),
      lessonProgress,
    };
  },

  toRow: (state) => ({
    xp: state.xp,
    streak: state.streak,
    best_streak: state.bestStreak,
    last_active_date: state.lastActiveDate,
    lesson_progress: state.lessonProgress,
  }),

  fromRow: (row) => ({
    xp: row.xp as number,
    streak: row.streak as number,
    bestStreak: row.best_streak as number,
    lastActiveDate: row.last_active_date as string | null,
    lessonProgress: row.lesson_progress as ProgressState["lessonProgress"],
  }),
};

/** Flashcards: vale o que foi marcado aqui desde a última sincronização; no resto, acerto vence erro. */
export const flashcardsStore: StoreConfig<FlashcardsState> = {
  storageKey: "aprenda-portugol:flashcards",
  table: "flashcards_progress",
  empty: { results: {}, totalScore: 0 },

  merge(local, other, base) {
    const results: Record<string, FlashcardResult> = { ...other.results };
    for (const [id, ours] of Object.entries(local.results)) {
      const changedHere = base !== null && base.results[id] !== ours;
      if (changedHere || ours === "correct" || !results[id]) results[id] = ours;
    }
    return { results, totalScore: Math.max(local.totalScore, other.totalScore) };
  },

  toRow: (state) => ({ results: state.results, total_score: state.totalScore }),

  fromRow: (row) => ({
    results: row.results as FlashcardsState["results"],
    totalScore: row.total_score as number,
  }),
};
