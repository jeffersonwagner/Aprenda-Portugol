import { describe, expect, it } from "vitest";
import { checkAnswer } from "../lib/exercise";
import { inicio } from "../lib/portugol/testUtils";
import type { CodeExercise } from "../types";
import { lessons } from "./lessons";

// Uma solução correta por desafio de código. Se um desafio novo for criado sem
// solução aqui, o primeiro teste falha.
const solucoes: Record<string, string> = {
  "pp-3-1": inicio('escreva("Aprendendo Portugol!")'),
  "es-3-1": inicio('cadeia nome\nleia(nome)\nescreva("Olá, ", nome)'),
  "dec-3-1": inicio(
    'inteiro idade\nleia(idade)\nse (idade >= 18)\n{\nescreva("Maior de idade")\n}\nsenao\n{\nescreva("Menor de idade")\n}'
  ),
  "rep-3-1": inicio('para (inteiro i = 1; i <= 5; i++)\n{\nescreva(i, " ")\n}'),
  "vet-3-1": inicio(
    "inteiro numeros[3]\ninteiro soma = 0\nnumeros[0] = 10\nnumeros[1] = 20\nnumeros[2] = 30\npara (inteiro i = 0; i < 3; i++)\n{\nsoma = soma + numeros[i]\n}\nescreva(soma)"
  ),
  "fun-3-1":
    "programa\n{\nfuncao inteiro dobro(inteiro x)\n{\nretorne x * 2\n}\nfuncao inicio()\n{\nescreva(dobro(21))\n}\n}",
  "ar-3-1": inicio("inteiro a, b\nleia(a)\nleia(b)\nescreva(a % b)"),
  "esc-2-1": inicio(
    'inteiro posicao\nleia(posicao)\nescolha (posicao)\n{\ncaso 1: escreva("Ouro") pare\ncaso 2: escreva("Prata") pare\ncaso 3: escreva("Bronze") pare\n}'
  ),
  "mat-3-1": inicio(
    "inteiro m[2][2]\nm[0][0] = 1\nm[0][1] = 2\nm[1][0] = 3\nm[1][1] = 4\nescreva(m[0][0] + m[1][1])"
  ),
};

const desafios = lessons
  .flatMap((l) => l.exercises)
  .filter((e): e is CodeExercise => e.type === "code");

describe("desafios de código das lições", () => {
  it("todo desafio tem uma solução testada", () => {
    expect(desafios.map((d) => d.id).sort()).toEqual(Object.keys(solucoes).sort());
  });

  it.each(desafios)("$id aceita a solução correta", (desafio) => {
    expect(checkAnswer(desafio, solucoes[desafio.id])).toBe(true);
  });

  it.each(desafios)("$id recusa o código inicial sem alterações", (desafio) => {
    expect(checkAnswer(desafio, desafio.starterCode)).toBe(false);
  });
});
