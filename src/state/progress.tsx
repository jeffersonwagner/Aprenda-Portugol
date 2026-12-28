import { createContext, useContext, useMemo, type ReactNode } from "react";
import { lessons } from "../data/lessons";
import { daysBetween, progressStore } from "../lib/progressSync";
import type { ProgressState } from "../types";
import { useSyncedStore } from "./useSyncedStore";

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export interface LessonResultInput {
  lessonId: string;
  totalExercises: number;
  correctCount: number;
  mistakes: number;
}

export interface LessonResultOutput {
  xpGained: number;
  stars: 1 | 2 | 3;
  isNewBest: boolean;
  streak: number;
}

interface ProgressContextValue {
  state: ProgressState;
  recordLessonResult: (input: LessonResultInput) => LessonResultOutput;
  isLessonUnlocked: (lessonId: string) => boolean;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const { state, store } = useSyncedStore(progressStore);

  const value = useMemo<ProgressContextValue>(() => {
    function recordLessonResult({
      lessonId,
      totalExercises,
      correctCount,
      mistakes,
    }: LessonResultInput): LessonResultOutput {
      const stars: 1 | 2 | 3 = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
      const xpGained = totalExercises * 10 + (stars - 1) * 10;
      const today = todayKey();
      const { lastActiveDate, streak: previousStreak, lessonProgress } = store.getState();
      const existing = lessonProgress[lessonId];

      let streak = previousStreak;
      if (lastActiveDate !== today) {
        streak = lastActiveDate !== null && daysBetween(lastActiveDate, today) === 1 ? previousStreak + 1 : 1;
      }

      store.update((prev) => ({
        xp: prev.xp + xpGained,
        streak,
        lastActiveDate: today,
        lessonProgress: {
          ...prev.lessonProgress,
          [lessonId]: {
            completed: true,
            stars: existing && existing.stars > stars ? existing.stars : stars,
            bestScore: Math.max(existing?.bestScore ?? 0, correctCount / totalExercises),
          },
        },
      }));

      return { xpGained, stars, isNewBest: !existing || stars > existing.stars, streak };
    }

    function isLessonUnlocked(lessonId: string): boolean {
      const index = lessons.findIndex((l) => l.id === lessonId);
      if (index <= 0) return true;
      const previous = lessons[index - 1];
      return Boolean(state.lessonProgress[previous.id]?.completed);
    }

    return { state, recordLessonResult, isLessonUnlocked };
  }, [state, store]);

  return (
    <ProgressContext.Provider value={value}>
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error("useProgress deve ser usado dentro de ProgressProvider");
  }
  return ctx;
}
