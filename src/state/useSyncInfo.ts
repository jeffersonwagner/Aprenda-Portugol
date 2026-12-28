import { useFlashcardsProgress } from "./flashcardsProgress";
import { useProgress } from "./progress";
import type { SyncInfo } from "./useSyncedStore";

/** Situação das duas sincronizações juntas (lições e flashcards): vale a pior delas. */
export function useSyncInfo(): SyncInfo {
  const all = [useProgress().sync, useFlashcardsProgress().sync];
  const status = (["error", "syncing", "synced"] as const).find((s) => all.some((sync) => sync.status === s));
  return { status: status ?? "off", retry: () => all.forEach((sync) => sync.retry()) };
}
