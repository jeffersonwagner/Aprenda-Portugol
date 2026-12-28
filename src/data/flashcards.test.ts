import { describe, expect, it } from "vitest";
import { execute } from "../lib/portugol";
import { flashcards } from "./flashcards";
import oficial from "./flashcards.oficial.json";

// flashcards.oficial.json guarda, para cada solução, as entradas usadas e a
// saída obtida no núcleo do Portugol Studio (UNIVALI-LITE/Portugol-Studio).
const execucoes: Record<string, { entradas: string[]; saida: string }> = oficial;

describe("soluções dos flashcards", () => {
  it("todas têm uma execução de referência", () => {
    expect(Object.keys(execucoes).sort()).toEqual(flashcards.map((c) => c.id).sort());
  });

  it.each(flashcards)("$id tem a mesma saída do Portugol Studio", ({ id, solution }) => {
    const { entradas, saida } = execucoes[id];
    expect(execute(solution, entradas)).toEqual({ output: saida, error: null });
  });
});
