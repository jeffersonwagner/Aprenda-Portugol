import type { ProgressState } from "../types";

const DAY_MS = 86_400_000;

/** O dia no fuso de quem está usando o app, no formato AAAA-MM-DD. */
export function dateKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

/** Dias entre duas datas no formato AAAA-MM-DD. */
export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS);
}

/** Sequência de dias depois de concluir uma lição hoje. */
export function nextStreak(streak: number, lastActiveDate: string | null, today: string): number {
  if (lastActiveDate === null) return 1;
  const gap = daysBetween(lastActiveDate, today);
  if (gap > 1) return 1;
  return gap === 1 ? streak + 1 : streak;
}

/** Como ficam as sequências depois de concluir uma lição hoje. */
export function streakAfterLesson(
  { streak, bestStreak, lastActiveDate }: ProgressState,
  today: string
): Pick<ProgressState, "streak" | "bestStreak" | "lastActiveDate"> {
  const next = nextStreak(streak, lastActiveDate, today);
  // `streak` entra na conta porque um progresso antigo pode não ter a maior sequência guardada
  return { streak: next, bestStreak: Math.max(bestStreak, streak, next), lastActiveDate: today };
}
