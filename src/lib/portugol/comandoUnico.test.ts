import { describe, expect, it } from "vitest";
import { erro, inicio, saida } from "./testUtils";

const roda = (comandos: string) => saida(inicio(comandos));

describe("comando único sem chaves", () => {
  it("depois de se", () => {
    expect(roda('inteiro i = 2\nse (i > 1) escreva(" x ")')).toBe(" x ");
    expect(roda('inteiro i = 0\nse (i > 1) escreva(" x ")\nescreva("fim")')).toBe("fim");
  });

  it("depois de senao", () => {
    expect(roda('se (falso) escreva("a") senao escreva("b")')).toBe("b");
    expect(roda('se (falso) { escreva("a") } senao escreva("b")\nescreva("c")')).toBe("bc");
  });

  it("em cadeias de senao se", () => {
    expect(
      roda('inteiro i = 1\nse (i == 0) escreva("a") senao se (i == 1) escreva("b") senao escreva("c")')
    ).toBe("b");
  });

  it("o senao pertence ao se mais próximo", () => {
    expect(roda('se (verdadeiro) se (falso) escreva("a") senao escreva("b")')).toBe("b");
  });

  it("depois de enquanto", () => {
    expect(roda("inteiro i = 0\nenquanto (i < 3) i++\nescreva(i)")).toBe("3");
  });

  it("depois de para, inclusive aninhado", () => {
    expect(roda('para (inteiro i = 0; i < 3; i++)\nescreva(i)\nescreva("f")')).toBe("012f");
    expect(
      roda('para (inteiro i = 0; i < 2; i++) para (inteiro j = 0; j < 2; j++) escreva(i, j, " ")')
    ).toBe("00 01 10 11 ");
  });

  it("depois de faca", () => {
    expect(roda("inteiro i = 0\nfaca i++ enquanto (i < 3)\nescreva(i)")).toBe("3");
  });

  it("só o primeiro comando pertence à estrutura", () => {
    expect(roda('se (falso) escreva("a") escreva("b")')).toBe("b");
  });

  it("retorne sem valor pode ser o comando único antes de senao", () => {
    expect(roda('se (falso) retorne senao escreva("a")\nescreva("b")')).toBe("ab");
  });

  it("uma declaração como comando único só vale dentro da estrutura", () => {
    expect(roda('se (verdadeiro) inteiro x = 1\nescreva("ok")')).toBe("ok");
    expect(erro(inicio("se (verdadeiro) inteiro x = 1\nescreva(x)"))).toContain("'x' não foi declarada");
  });

  it.each([
    ["estrutura sem comando", "se (verdadeiro)"],
    ["ponto e vírgula no lugar do comando", 'se (verdadeiro);\nescreva("a")'],
    ["bloco solto", '{ escreva("a") }'],
    ["condição sem parênteses", 'se verdadeiro escreva("a")'],
  ])("recusa %s", (_, comandos) => {
    erro(inicio(comandos));
  });
});
