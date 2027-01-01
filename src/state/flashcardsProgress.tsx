import { createContext, useContext, useMemo, type ReactNode } from "react";
import { newAchievements, type Achievement } from "../data/achievements";
import { flashcardsStore } from "../lib/progressSync";
import type { FlashcardLevel, FlashcardResult, FlashcardsState } from "../types";
import { useSyncedStore, type SyncInfo } from "./useSyncedStore";

interface FlashcardsProgressContextValue {
  state: FlashcardsState;
  sync: SyncInfo;
  /** Devolve as conquistas ganhas com este resultado. */
  recordResult: (cardId: string, result: FlashcardResult, pointsEarned: number) => Achievement[];
  masteredCount: (cardIds: string[]) => number;
}

const FlashcardsProgressContext = createContext<FlashcardsProgressContextValue | null>(
  null
);

export function FlashcardsProgressProvider({ children }: { children: ReactNode }) {
  const { state, store, sync } = useSyncedStore(flashcardsStore);

  const value = useMemo<FlashcardsProgressContextValue>(() => {
    function recordResult(cardId: string, result: FlashcardResult, pointsEarned: number): Achievement[] {
      const before = store.getState();
      store.update((prev) => ({
        totalScore: prev.totalScore + (result === "correct" ? pointsEarned : 0),
        results: { ...prev.results, [cardId]: result },
      }));
      return newAchievements({ flashcards: before }, { flashcards: store.getState() });
    }

    function masteredCount(cardIds: string[]): number {
      return cardIds.filter((id) => state.results[id] === "correct").length;
    }

    return { state, sync, recordResult, masteredCount };
  }, [state, store, sync]);

  return (
    <FlashcardsProgressContext.Provider value={value}>
      {children}
    </FlashcardsProgressContext.Provider>
  );
}

export function useFlashcardsProgress(): FlashcardsProgressContextValue {
  const ctx = useContext(FlashcardsProgressContext);
  if (!ctx) {
    throw new Error(
      "useFlashcardsProgress deve ser usado dentro de FlashcardsProgressProvider"
    );
  }
  return ctx;
}

export function cardIdsForLevel(
  allIds: { id: string; level: FlashcardLevel }[],
  level: FlashcardLevel | "todos"
): string[] {
  return allIds
    .filter((c) => level === "todos" || c.level === level)
    .map((c) => c.id);
}
