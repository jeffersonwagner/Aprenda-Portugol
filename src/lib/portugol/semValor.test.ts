import { describe, expect, test } from "vitest";
import { erro, inicio, saida } from "./testUtils";

// Casos conferidos no núcleo oficial do Portugol Studio (verificacao/programas/sondas-3 a sondas-5)

const comX = (comandos: string) => inicio(`inteiro x, a = 1\n${comandos}`);

describe("variável usada sem receber valor", () => {
  test.each([
    "escreva(x)",
    "x = x + 1",
    "x += 1",
    "x++",
    "inteiro v[2] v[x] = 1",
    "inteiro v[] = {x}",
    "inteiro y = y + 1",
    "se (a == 1 e x == 0) { }",
    "enquanto (x < 3) { x = 1 }",
    "para (x; x < 3; x++) { }",
  ])("recusa %s", (comandos) => {
    expect(erro(comX(comandos))).toContain("não foi inicializada");
  });

  test("atribuição, leia e parâmetro dão valor; vetor já nasce com valores", () => {
    expect(saida(comX('x = 2\nescreva(x)\ninteiro y\nleia(y)\ninteiro v[2]\nescreva(y, v[0])'), ["5"])).toBe("250");
  });

  test("passar para uma função também é usar, com ou sem &", () => {
    const programa = (parametro: string, comandos: string) =>
      `programa { funcao f(${parametro}) { } funcao inicio() { ${comandos} } }`;
    erro(programa("inteiro p", "inteiro x f(x)"));
    erro(programa("inteiro &p", "inteiro x f(x)"));
    expect(saida(programa("inteiro &p", "inteiro x = 1 f(x) escreva(x)"))).toBe("1");
  });

  test("global: vale a ordem das funções no código", () => {
    const le = "funcao inicio() { da() escreva(g) }";
    const da = "funcao da() { g = 7 }";
    expect(saida(`programa { inteiro g ${da} ${le} }`)).toBe("7");
    erro(`programa { inteiro g ${le} ${da} }`);
  });
});

describe("variável que só recebe valor em alguns caminhos", () => {
  test.each([
    "se (a == 1) { x = 1 }\nescreva(x)",
    "se (a == 1) { x = 1 } senao se (a == 2) { x = 2 }\nescreva(x)",
    "se (a == 2) { escreva(a) } senao { x = 1 }\nse (falso) { x = 1 } senao { escreva(x) }",
    "enquanto (a < 3) { x = a a++ }\nescreva(x)",
    "para (inteiro i = 0; i < 3; i++) { x = i }\nescreva(x)",
    "faca { se (a == 1) { pare } x = 1 } enquanto (a < 3)\nescreva(x)",
    "escolha (a) { caso 1: x = 1 pare caso 2: x = 2 pare }\nescreva(x)",
    "escolha (a) { caso 1: x = 1 caso contrario: escreva(x) }",
    "const logico C = verdadeiro\nse (C) { x = 1 }\nescreva(x)",
    "enquanto (verdadeiro) { x = 5 pare }\nescreva(x)",
  ])("recusa %s", (comandos) => {
    expect(erro(comX(comandos))).toMatch(/pode chegar aqui sem valor/);
  });

  test.each([
    ["se (a == 1) { x = 1 } senao { x = 2 }\nescreva(x)", "1"],
    ["se (a == 2) { retorne } senao { x = 1 }\nescreva(x)", "1"],
    ["se (1 < 2 e verdadeiro) { x = 1 }\nescreva(x)", "1"],
    ["faca { x = a a++ } enquanto (x < 3)\nescreva(x)", "3"],
    ["enquanto (1 == 1) { x = 5 pare }\nescreva(x)", "5"],
    ["escolha (a) { caso 1: x = 1 pare caso contrario: x = 2 pare }\nescreva(x)", "1"],
    ["escolha (a) { caso 1: caso contrario: x = 2 }\nescreva(x)", "2"],
    ['se (a == 1) { x = 1 }\nescreva("ok")', "ok"],
  ])("aceita %s", (comandos, esperado) => {
    expect(saida(comX(comandos))).toBe(esperado);
  });

  test("não vale para globais nem para variável passada por &", () => {
    expect(saida("programa { inteiro g funcao inicio() { se (1 == 2) { g = 5 } escreva(g) } }")).toBe("0");
    expect(
      saida("programa { funcao f(inteiro &r) { r = r + 1 } funcao inicio() { inteiro x se (1 == 2) { x = 5 } f(x) escreva(x) } }")
    ).toBe("1");
  });

  test("vetor sem tamanho não pode ser usado", () => {
    erro(inicio("inteiro v[]\nv[0] = 1"));
    erro("programa { funcao f(inteiro v[]) { } funcao inicio() { inteiro v[] f(v) } }");
  });
});

describe("comando que nunca será executado", () => {
  test.each([
    'se (a == 1) { retorne } senao { retorne }\nescreva("b")',
    "retorne\nse (a == 1) { }",
    'enquanto (1 == 1) { a++ }\nescreva("b")',
    'para (a = 0; verdadeiro; a++) { }\nescreva("b")',
    'para (a = 0; falso; a++) { escreva("b") }',
    'faca { retorne } enquanto (verdadeiro)\nescreva("b")',
    "enquanto (verdadeiro) { se (a == 1) { pare } senao { pare } a++ }",
  ])("recusa %s", (comandos) => {
    expect(erro(inicio(`inteiro a = 1\n${comandos}`))).toContain("nunca será executado");
  });

  test("enquanto com verdadeiro ou falso escrito direto é aceito", () => {
    expect(saida(inicio('enquanto (falso) { escreva("a") }\nescreva("b")'))).toBe("b");
    expect(saida(inicio('inteiro i = 0\nenquanto (verdadeiro) { i++ se (i > 3) { retorne } }\nescreva("b")'))).toBe("");
  });

  test("função que nunca é chamada não passa por essa conferência", () => {
    const f = (corpo: string) => `programa { funcao f() { inteiro x, a = 1 ${corpo} } funcao inicio() { escreva("ok") } }`;
    expect(saida(f("se (a == 1) { x = 1 } escreva(x)"))).toBe("ok");
    erro(f("escreva(x)"));
  });
});
