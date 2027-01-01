import { describe, expect, test } from "vitest";
import { erro, inicio, saida } from "./testUtils";

const MAX = 2147483647;

describe("inteiro tem 32 bits, como no Portugol Studio", () => {
  test("passar do limite dá a volta", () => {
    expect(saida(inicio(`inteiro x = ${MAX}\nx = x + 1\nescreva(x)`))).toBe("-2147483648");
    expect(saida(inicio(`inteiro x = -${MAX} - 1\nescreva(x - 1, " ", -x, " ", x / -1)`))).toBe(
      "2147483647 -2147483648 -2147483648"
    );
  });

  test("a multiplicação estoura sem perder precisão", () => {
    expect(saida(inicio('inteiro a = 65536, b = 123456789, c = 987654321\nescreva(a * a, " ", b * c)'))).toBe("0 -67153019");
  });

  test("fatorial de 20 estoura", () => {
    expect(saida(inicio("inteiro f = 1\npara (inteiro i = 1; i <= 20; i++) { f = f * i }\nescreva(f)"))).toBe("-2102132736");
  });

  test("a conta com real não estoura", () => {
    expect(saida(inicio(`escreva(${MAX} + 1.0)`))).toBe("2.147483648E9");
  });

  test("zero nunca fica negativo", () => {
    expect(saida(inicio('inteiro z = 0\nescreva(-z, " ", -1 / 2, " ", -4 % 2, " ", 0 * -5)'))).toBe("0 0 0 0");
  });

  test("número maior que o limite é recusado antes de executar, mesmo negativo", () => {
    expect(erro(inicio("inteiro x = 2147483648"))).toContain("32 bits");
    expect(erro(inicio("inteiro x = -2147483648"))).toContain("32 bits");
  });
});
