import { describe, expect, test } from "vitest";
import { erro, saida } from "./testUtils";

// Casos conferidos no núcleo oficial do Portugol Studio (verificacao/programas/sondas-6)

describe("função inteiro que devolve um valor real", () => {
  const f = (valor: string) => `programa { funcao inteiro f(real x) { retorne ${valor} } funcao inicio() { escreva(f(2.5)) } }`;

  test.each([
    ["x", "2"],
    ["(x * 3)", "7"],
    ["-x", "-2"],
    // Sem parênteses, só o primeiro valor da conta é convertido para inteiro
    ["x * 3", "6"],
    ["-x * 2", "-4"],
    ["x * 2 + 1", "5"],
  ])("retorne %s", (valor, esperado) => {
    expect(saida(f(valor))).toBe(esperado);
  });

  test.each(["x * 3.0", "7 / x", "1 + x * 2", "x++"])("recusa retorne %s", (valor) => {
    erro(f(valor));
  });
});

test.each(["2.9", "7 / 2.0", "b"])("global inteiro não aceita o valor real %s", (valor) => {
  expect(erro(`programa { real b = 2.5 inteiro a = ${valor} funcao inicio() { } }`)).toContain("global");
});

test("constante e variável local inteiro aceitam valor real", () => {
  expect(saida("programa { const inteiro A = 2.9 funcao inicio() { inteiro b = 3.9 escreva(A, b) } }")).toBe("23");
});

describe("função chamada só em caso ou em matriz", () => {
  const com = (comandos: string) => `programa { funcao inteiro f() { retorne 2 } funcao inicio() { ${comandos} } }`;

  test.each(["inteiro n = 2 escolha (n) { caso f(): escreva(1) }", "inteiro m[][] = {{f(), 1}}"])("recusa %s", (comandos) => {
    erro(com(comandos));
  });

  test("é aceita se também for chamada em outro lugar", () => {
    expect(saida(com("inteiro n = f() escolha (n) { caso f(): escreva(1) }"))).toBe("1");
  });
});
