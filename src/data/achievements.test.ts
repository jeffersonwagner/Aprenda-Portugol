import { describe, expect, it } from "vitest";
import { flashcardsStore, progressStore } from "../lib/progressSync";
import type { FlashcardsState, LessonProgress, ProgressState } from "../types";
import { achievements, newAchievements } from "./achievements";
import { flashcards } from "./flashcards";
import { lessons } from "./lessons";

const perfeita: LessonProgress = { completed: true, stars: 3, bestScore: 1 };

function trilha(licoes: Record<string, LessonProgress>, xp = 0): ProgressState {
  return { ...progressStore.empty, xp, lessonProgress: licoes };
}

function cards(ids: string[], result: "correct" | "wrong" = "correct"): FlashcardsState {
  return { totalScore: 0, results: Object.fromEntries(ids.map((id) => [id, result])) };
}

/** Ids das conquistas ganhas com este progresso. */
function ganhas(progress = progressStore.empty, flash = flashcardsStore.empty): string[] {
  return newAchievements({}, { progress, flashcards: flash }).map((a) => a.id);
}

const todas = Object.fromEntries(lessons.map((l) => [l.id, perfeita]));
const primeirasLicoes = (n: number) => Object.fromEntries(lessons.slice(0, n).map((l) => [l.id, perfeita]));

describe("conquistas", () => {
  it("quem acabou de começar não tem nenhuma", () => {
    expect(ganhas()).toEqual([]);
  });

  it("dá para ganhar todas, sem repetir lições além do XP", () => {
    expect(ganhas({ ...trilha(todas, 1500), bestStreak: 30 }, cards(flashcards.map((c) => c.id)))).toEqual(achievements.map((a) => a.id));
    expect(new Set(achievements.map((a) => a.id)).size).toBe(achievements.length);
  });

  it("as de completar tudo pedem exatamente o que existe no app", () => {
    const quaseTodas = { ...todas };
    delete quaseTodas["rec-1"];
    expect(ganhas(trilha(quaseTodas))).not.toContain("trilha-completa");
    expect(ganhas(trilha(todas))).toContain("trilha-completa");

    const ids = flashcards.map((c) => c.id);
    expect(ganhas(undefined, cards(ids.slice(1)))).not.toContain("baralho-completo");
    expect(ganhas(undefined, cards(ids))).toContain("baralho-completo");
  });

  it("conta as lições concluídas", () => {
    expect(ganhas(trilha(primeirasLicoes(1)))).toContain("primeira-licao");
    expect(ganhas(trilha(primeirasLicoes(9)))).not.toContain("dez-licoes");
    expect(ganhas(trilha(primeirasLicoes(10)))).toContain("dez-licoes");
  });

  it("a sequência de dias vale pela maior já feita, e não pela atual", () => {
    const sequencia = (streak: number, bestStreak: number) => ganhas({ ...progressStore.empty, streak, bestStreak });
    expect(sequencia(2, 2)).toEqual([]);
    expect(sequencia(3, 3)).toEqual(["sequencia-3"]);
    expect(sequencia(1, 7)).toEqual(["sequencia-3", "sequencia-7"]);
    expect(sequencia(1, 30)).toEqual(["sequencia-3", "sequencia-7", "sequencia-30"]);
    // Progresso salvo antes de o app guardar a maior sequência
    expect(sequencia(7, 0)).toEqual(["sequencia-3", "sequencia-7"]);
  });

  it("desafio de código só conta se foi resolvido, mesmo com a lição concluída", () => {
    const errado: LessonProgress = { completed: true, stars: 2, bestScore: 0 };
    expect(ganhas(trilha({ "pp-3": errado }))).not.toContain("primeiro-programa");
    expect(ganhas(trilha({ "pp-3": { ...errado, bestScore: 1 } }))).toContain("primeiro-programa");
  });

  it("errar um flashcard já estudado não tira a conquista", () => {
    const ids = flashcards.slice(0, 10).map((c) => c.id);
    expect(ganhas(undefined, cards(ids, "wrong"))).toContain("dez-cards");
  });

  it("ignora lições e cards que não existem mais no app", () => {
    expect(ganhas(trilha({ "licao-antiga": perfeita }), cards(Array.from({ length: 50 }, (_, i) => `antigo-${i}`)))).toEqual([]);
  });

  it("juntar o progresso de dois aparelhos nunca tira uma conquista", () => {
    const a = trilha(primeirasLicoes(10), 500);
    const b = trilha({ "pp-1": { completed: true, stars: 1, bestScore: 0.4 } }, 20);
    for (const junto of [progressStore.merge(a, b, null), progressStore.merge(b, a, null)]) {
      expect(ganhas(junto)).toEqual(expect.arrayContaining(ganhas(a)));
    }
  });
});

describe("newAchievements", () => {
  it("devolve só as que foram ganhas agora", () => {
    const antes = trilha(primeirasLicoes(9), 490);
    const depois = trilha(primeirasLicoes(10), 560);
    expect(newAchievements({ progress: antes }, { progress: depois }).map((a) => a.id)).toEqual([
      "dez-licoes",
      "tres-estrelas-10",
      "xp-500",
    ]);
    expect(newAchievements({ progress: depois }, { progress: depois })).toEqual([]);
  });
});
