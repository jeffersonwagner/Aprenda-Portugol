import { createContext, useContext, useMemo, type ReactNode } from "react";
import { newAchievements, type Achievement } from "../data/achievements";
import { lessons } from "../data/lessons";
import { progressStore } from "../lib/progressSync";
import { dateKey, nextStreak } from "../lib/streak";
import type { ProgressState } from "../types";
import { useSyncedStore, type SyncInfo } from "./useSyncedStore";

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
  newAchievements: Achievement[];
}

interface ProgressContextValue {
  state: ProgressState;
  sync: SyncInfo;
  recordLessonResult: (input: LessonResultInput) => LessonResultOutput;
  isLessonUnlocked: (lessonId: string) => boolean;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const { state, store, sync } = useSyncedStore(progressStore);

  const value = useMemo<ProgressContextValue>(() => {
    function recordLessonResult({
      lessonId,
      totalExercises,
      correctCount,
      mistakes,
    }: LessonResultInput): LessonResultOutput {
      const stars: 1 | 2 | 3 = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
      const xpGained = totalExercises * 10 + (stars - 1) * 10;
      const today = dateKey(new Date());
      const before = store.getState();
      const { lastActiveDate, streak: previousStreak, lessonProgress } = before;
      const existing = lessonProgress[lessonId];
      const streak = nextStreak(previousStreak, lastActiveDate, today);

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

      return {
        xpGained,
        stars,
        isNewBest: !existing || stars > existing.stars,
        streak,
        newAchievements: newAchievements({ progress: before }, { progress: store.getState() }),
      };
    }

    function isLessonUnlocked(lessonId: string): boolean {
      const index = lessons.findIndex((l) => l.id === lessonId);
      if (index <= 0) return true;
      const previous = lessons[index - 1];
      return Boolean(state.lessonProgress[previous.id]?.completed);
    }

    return { state, sync, recordLessonResult, isLessonUnlocked };
  }, [state, store, sync]);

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
