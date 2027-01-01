import { describe, expect, test } from "vitest";
import { erro, inicio, saida } from "./testUtils";

// Saídas conferidas no núcleo oficial do Portugol Studio (verificacao/programas/sondas-7)

const f = "funcao inteiro f(inteiro x)\n{\nretorne x | 1\n}";
const soma1 = "funcao inteiro soma1(inteiro &x)\n{\nx = x + 1\nretorne x\n}";
const com = (funcao: string, comandos: string) => `programa\n{\n${funcao}\nfuncao inicio()\n{\n${comandos}\n}\n}`;
const valor = (expressao: string) => saida(inicio(`inteiro a = 12, b = 10, c = 3\nescreva(${expressao})`));
const recusa = (expressao: string) => erro(inicio(`inteiro a = 12, b = 10, c = 3\nescreva(${expressao})`));

describe("números em hexadecimal", () => {
  test.each([
    ["0xFF", "255"],
    ["0XfF", "255"],
    ["0x0", "0"],
    ["0xFFFFFF", "16777215"],
    ["0x1e5", "485"],
    ["-0xF", "-15"],
    ["0x10 * 2.5", "40.0"],
    ['"0x1" + 0x1', "0x11"],
  ])("%s vale %s", (expressao, esperado) => {
    expect(valor(expressao)).toBe(esperado);
  });

  test("vai só até 6 dígitos, e a mensagem explica", () => {
    expect(recusa("0x1234567")).toContain("6 dígitos");
    expect(recusa("0x0000001")).toContain("6 dígitos");
  });

  test.each(["0x", "0xG", "0xFG", "00xFF", "0xFF.5", "0 xFF", "0b101"])("recusa %s", (expressao) => {
    recusa(expressao);
  });

  test("é um valor simples: serve em constante, tamanho de vetor e caso", () => {
    expect(
      saida(inicio('const inteiro N = 0xA\ninteiro v[0x2]\nescolha (10) { caso 0xA: escreva("dez") pare caso 1: escreva("um") }\nescreva(N, v[0x1])'))
    ).toBe("dez100");
    erro(inicio('escolha (1) { caso 0xFF: escreva("a") pare caso 255: escreva("b") }'));
  });

  test("leia não aceita hexadecimal", () => {
    erro(inicio("inteiro a\nleia(a)"), ["0xF"]);
  });
});

describe("operadores bit a bit", () => {
  test.each([
    ["a & b", "8"],
    ["a | b", "14"],
    ["a ^ b", "6"],
    ["~a", "-13"],
    ["~~a", "12"],
    ["a << c", "96"],
    ["a >> 1", "6"],
    ["-a >> 1", "-6"],
    ["1 << 31", "-2147483648"],
    ["1 << 33", "2"],
    ["1 << -1", "-2147483648"],
    ["2147483647 << 1", "-2"],
    ["a&b|c^1<<2>>1", "9"],
  ])("%s dá %s", (expressao, esperado) => {
    expect(valor(expressao)).toBe(esperado);
  });

  test.each([
    ["a & b + 1", "8"],
    ["a << 1 + 1", "48"],
    ["a + 1 << 2", "52"],
    ["a - b >> 1", "1"],
    ["a | b & c", "14"],
    ["a ^ b & c", "14"],
    ["a | 1 << 2", "12"],
    ["a ^ b | c", "7"],
    ["~a + 1", "-12"],
    ["~a & b", "2"],
  ])("sem parênteses, %s segue a ordem do Java: %s", (expressao, esperado) => {
    expect(valor(expressao)).toBe(esperado);
  });

  test("com parênteses, entram em comparações, somas de texto e contas com real", () => {
    expect(valor('(a & b) == 8, "x" + (a & b), (a & b) * 1.5, (a & 4) != 0 e (a | 2) == 14')).toBe(
      "verdadeirox812.0verdadeiro"
    );
  });

  test("numa comparação, os parênteses são obrigatórios", () => {
    expect(recusa("a & 1 == 0")).toContain("parênteses");
    expect(recusa("a << 1 > 5")).toContain("parênteses");
  });

  test.each(["1.5 & 1", "a << 1.0", "~1.5", "~verdadeiro", "verdadeiro & falso", "'a' | 1", '"x" + a & b', "nao a & 1"])(
    "só funcionam entre inteiros: recusa %s",
    (expressao) => {
      expect(recusa(expressao)).toMatch(/inteiro|logico/);
    }
  );

  test.each(["a >>> 1", "a && b", "a || b", "a ~ b", "a &", "& a"])("recusa %s", (expressao) => {
    recusa(expressao);
  });

  test.each(["a & 1", "~a", "a &= 1", "a <<= 1"])("recusa o comando %s", (comando) => {
    erro(inicio(`inteiro a = 1\n${comando}`));
  });

  test("o lado direito de += se mistura à conta", () => {
    expect(
      saida(inicio('inteiro a = 5\na *= 1 & 3\nescreva(a, " ")\na += 1 | 2\nescreva(a, " ")\na -= 1 << 1\nescreva(a, " ")\na /= 1 ^ 2\nescreva(a)'))
    ).toBe("1 2 2 0");
    erro(inicio("real r = 1.5\nr += 1 | 2"));
  });

  test("++ no começo da conta continua valendo só para a variável", () => {
    expect(saida(inicio('inteiro a = 5\nescreva(a++ & 7, " ", ++a | 8, " ", a)'))).toBe("6 15 15");
    erro(inicio("inteiro a = 5\nescreva(~a++)"));
  });

  test("conta os bits ligados de um número", () => {
    expect(saida(inicio("inteiro n = 13, t = 0\nenquanto (n != 0) {\nt = t + (n & 1)\nn = n >> 1\n}\nescreva(t)"))).toBe("3");
  });
});

describe("onde o Portugol Studio trata os operadores bit a bit de outro jeito", () => {
  test("num caso ou num escolha com expressões, &, | e ^ precisam de parênteses", () => {
    const escolha = (valor: string, caso: string) =>
      inicio(`escolha (${valor}) { caso ${caso}: escreva("s") pare caso 9: escreva("n") }`);
    expect(saida(escolha("3", "(1 | 2)"))).toBe("s");
    expect(saida(escolha("2", "1 << 1"))).toBe("s");
    expect(saida(escolha("-2", "~1"))).toBe("s");
    expect(saida(escolha("6 & 3", "2"))).toBe("s");
    expect(erro(escolha("3", "1 | 2"))).toContain("parênteses");
    expect(erro(escolha("6 & 3", "1 + 1"))).toContain("parênteses");
    expect(saida(escolha("(6 & 3)", "1 + 1"))).toBe("s");
  });

  test("a chamada dentro de ~ só funciona se a função também for chamada fora dele", () => {
    expect(erro(com(f, "escreva(~f(4))"))).toContain("Guarde o valor de 'f'");
    erro(com(f, "inteiro v[9]\nescreva(~v[f(4)])"));
    erro(com(f, "inteiro m[1][2] = {{~1, f(2)}}"));
    expect(saida(com(f, 'inteiro z = f(1)\nescreva(~f(4), " ", 1 & f(4))'))).toBe("-6 1");
  });

  test("a variável passada com & dentro de ~ também precisa ser passada fora dele", () => {
    expect(saida(com(soma1, 'inteiro a = 1, z = soma1(a)\nescreva(~soma1(a), " ", a, z)'))).toBe("-4 32");
    erro(com(soma1, "inteiro a = 1, b = 1, z = soma1(a)\nescreva(~soma1(b))"));
    expect(saida(com(soma1, 'inteiro a = 1, b = 1, z = soma1(a)\nescreva(~soma1(b), " ")\nsoma1(b)\nescreva(b)'))).toBe("-3 3");
  });

  test("o tamanho de um vetor é conferido com os lados trocados", () => {
    expect(saida(inicio("inteiro v[1 << 3]\nv[7] = 1\nescreva(v[7])"))).toBe("1");
    expect(saida(inicio("inteiro v[7 & 3]\nv[2] = 1\nescreva(v[2])"))).toBe("1");
    expect(saida(inicio('inteiro v[~2 + 9]\nescreva("k")'))).toBe("k");
    expect(saida(inicio("inteiro v[1 << 3] = {1, 2, 3, 4, 5, 6}\nescreva(v[5])"))).toBe("6");
    erro(inicio("inteiro v[1 << 3] = {1, 2, 3, 4, 5, 6, 7, 8}"));
    erro(inicio("inteiro v[8 >> 1]"));
    erro(inicio("inteiro v[4 & 3]"));
    erro(inicio("inteiro v[~(0 - 5)]"));
  });

  test("uma constante não aceita a conta", () => {
    erro(inicio("const inteiro N = 1 << 2"));
    erro(inicio("const inteiro N = ~5"));
  });

  test("uma condição só com números escritos conta como constante", () => {
    erro(inicio('enquanto ((1 & 1) == 1) { inteiro z = 1 }\nescreva("nunca")'));
  });
});
