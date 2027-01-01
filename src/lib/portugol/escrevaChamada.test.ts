import { expect, test } from "vitest";
import { saida } from "./testUtils";

test("o que a função escreve aparece antes do escreva que a chamou", () => {
  const programa = `programa {
    funcao inteiro dobro(inteiro n) { escreva("dobrando ") retorne n * 2 }
    funcao inicio() { escreva("a ") escreva(dobro(4)) }
  }`;
  expect(saida(programa)).toBe("a dobrando 8");
});
