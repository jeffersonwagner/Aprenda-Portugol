import { flashcardsStore, progressStore } from "../lib/progressSync";
import type { FlashcardsState, Lesson, LessonProgress, ProgressState } from "../types";
import { flashcards } from "./flashcards";
import { getLessonsByUnit, lessons } from "./lessons";
import { units } from "./units";

/** O progresso de onde saem as conquistas; o que faltar conta como vazio. */
export interface AchievementSources {
  progress?: ProgressState;
  flashcards?: FlashcardsState;
}

export interface Achievement {
  id: string;
  icon: string;
  title: string;
  description: string;
  target: number;
  /**
   * Quanto do alvo já foi feito. As conquistas não são salvas: saem do progresso a cada vez. Por isso
   * só vale contar o que nunca diminui: a maior sequência de dias, e não a atual; os flashcards
   * estudados, e não os acertos.
   */
  count(progress: ProgressState, flashcards: FlashcardsState): number;
}

const countLessons = (progress: ProgressState, matches: (result: LessonProgress, lesson: Lesson) => boolean) =>
  lessons.filter((lesson) => {
    const result = progress.lessonProgress[lesson.id];
    return result !== undefined && matches(result, lesson);
  }).length;

const completedLessons = (progress: ProgressState) => countLessons(progress, (result) => result.completed);

const completedUnits = (progress: ProgressState) =>
  units.filter((unit) => getLessonsByUnit(unit.id).every((l) => progress.lessonProgress[l.id]?.completed)).length;

const threeStars = (progress: ProgressState) => countLessons(progress, (result) => result.stars === 3);

/** A lição de desafio pode ser concluída com o código errado; aqui só vale o código certo. */
const solvedChallenges = (progress: ProgressState) =>
  countLessons(progress, (result, lesson) => result.bestScore === 1 && lesson.exercises.some((e) => e.type === "code"));

const xp = (progress: ProgressState) => progress.xp;

/** `streak` cobre o progresso salvo antes de o app guardar a maior sequência. */
const bestStreak = (progress: ProgressState) => Math.max(progress.bestStreak, progress.streak);

const studiedCards = (_: ProgressState, { results }: FlashcardsState) =>
  flashcards.filter((card) => results[card.id] !== undefined).length;

const challengeCount = lessons.filter((l) => l.exercises.some((e) => e.type === "code")).length;

export const achievements: Achievement[] = [
  {
    id: "primeira-licao",
    icon: "🌱",
    title: "Primeiro Passo",
    description: "Conclua sua primeira lição",
    target: 1,
    count: completedLessons,
  },
  {
    id: "dez-licoes",
    icon: "🚶",
    title: "Pegando o Ritmo",
    description: "Conclua 10 lições",
    target: 10,
    count: completedLessons,
  },
  {
    id: "vinte-licoes",
    icon: "🏃",
    title: "No Embalo",
    description: "Conclua 20 lições",
    target: 20,
    count: completedLessons,
  },
  {
    id: "trilha-completa",
    icon: "🎓",
    title: "Trilha Completa",
    description: `Conclua as ${units.length} unidades da trilha`,
    target: units.length,
    count: completedUnits,
  },
  {
    id: "tres-estrelas",
    icon: "✨",
    title: "Sem Errar",
    description: "Ganhe 3 estrelas em uma lição",
    target: 1,
    count: threeStars,
  },
  {
    id: "tres-estrelas-10",
    icon: "🌟",
    title: "Capricho",
    description: "Ganhe 3 estrelas em 10 lições",
    target: 10,
    count: threeStars,
  },
  {
    id: "tres-estrelas-25",
    icon: "💎",
    title: "Perfeccionista",
    description: "Ganhe 3 estrelas em 25 lições",
    target: 25,
    count: threeStars,
  },
  {
    id: "primeiro-programa",
    icon: "⌨️",
    title: "Primeiro Programa",
    description: "Resolva um desafio de código",
    target: 1,
    count: solvedChallenges,
  },
  {
    id: "cinco-programas",
    icon: "🔧",
    title: "Mão na Massa",
    description: "Resolva 5 desafios de código",
    target: 5,
    count: solvedChallenges,
  },
  {
    id: "todos-os-programas",
    icon: "🚀",
    title: "Código na Veia",
    description: `Resolva os ${challengeCount} desafios de código`,
    target: challengeCount,
    count: solvedChallenges,
  },
  {
    id: "sequencia-3",
    icon: "🔥",
    title: "Pegou Fogo",
    description: "Faça lições 3 dias seguidos",
    target: 3,
    count: bestStreak,
  },
  {
    id: "sequencia-7",
    icon: "📅",
    title: "Semana Cheia",
    description: "Faça lições 7 dias seguidos",
    target: 7,
    count: bestStreak,
  },
  {
    id: "sequencia-30",
    icon: "🌋",
    title: "Hábito Formado",
    description: "Faça lições 30 dias seguidos",
    target: 30,
    count: bestStreak,
  },
  {
    id: "xp-500",
    icon: "⭐",
    title: "Experiente",
    description: "Junte 500 XP",
    target: 500,
    count: xp,
  },
  {
    id: "xp-1500",
    icon: "🏆",
    title: "Veterania",
    description: "Junte 1500 XP",
    target: 1500,
    count: xp,
  },
  {
    id: "dez-cards",
    icon: "🗂️",
    title: "Boa Memória",
    description: "Estude 10 flashcards diferentes",
    target: 10,
    count: studiedCards,
  },
  {
    id: "baralho-completo",
    icon: "🧠",
    title: "Baralho Completo",
    description: `Estude os ${flashcards.length} flashcards`,
    target: flashcards.length,
    count: studiedCards,
  },
];

export function achievementCount(achievement: Achievement, sources: AchievementSources): number {
  const { progress = progressStore.empty, flashcards: cards = flashcardsStore.empty } = sources;
  return Math.min(achievement.count(progress, cards), achievement.target);
}

export function isEarned(achievement: Achievement, sources: AchievementSources): boolean {
  return achievementCount(achievement, sources) === achievement.target;
}

/** Conquistas que `after` tem e `before` não tinha. */
export function newAchievements(before: AchievementSources, after: AchievementSources): Achievement[] {
  return achievements.filter((a) => isEarned(a, after) && !isEarned(a, before));
}
