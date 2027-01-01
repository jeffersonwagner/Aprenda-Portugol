import { describe, expect, test } from "vitest";
import { erro, inicio, saida } from "./testUtils";

// Casos conferidos no núcleo oficial do Portugol Studio (verificacao/programas/sondas-3 a sondas-5)

/** Programa com funções antes de `inicio`. */
const comFuncao = (funcoes: string, comandos: string) =>
  `programa { ${funcoes}\nfuncao inicio() { ${comandos} } }`;

describe("tipos das operações", () => {
  test.each([
    ["escreva(5.5 % 2)", "% só funciona entre inteiros"],
    ['escreva("a" - 1)', "subtrair cadeia e inteiro"],
    ["escreva('a' + 1)", "somar caracter e inteiro"],
    ["escreva(verdadeiro + 1)", "somar logico e inteiro"],
    ['escreva("a" == 1)', "comparar cadeia e inteiro"],
    ['escreva("a" < "b")', "comparar cadeia e cadeia"],
    ["escreva(1 e verdadeiro)", "'e' entre inteiro e logico"],
    ["escreva(nao 1)", "'nao' espera um logico"],
    ["escreva(-verdadeiro)", "sinal de menos"],
  ])("recusa %s", (comando, mensagem) => {
    expect(erro(inicio(comando))).toContain(mensagem);
  });

  test("compara caracteres pela ordem", () => {
    expect(saida(inicio("escreva('a' < 'b', \" \", 'b' <= 'a')"))).toBe("verdadeiro falso");
  });

  test("o erro aparece mesmo em código que não seria executado", () => {
    erro(inicio('se (falso) { inteiro x = "a" }'));
  });

  test("cada operador tem sua vez na conferência dos tipos", () => {
    erro(inicio('inteiro a = 3\nescreva(a - 1 + "x")'));
    erro(inicio("escreva(1 < 2 == verdadeiro)"));
    expect(saida(inicio('inteiro a = 3\nescreva((a - 1) + "x")'))).toBe("2x");
    expect(saida(inicio("escreva(10 - 3 + 2, \" \", 100 / 10 * 2, \" \", 8 % 3 * 2)"))).toBe("9 20 4");
  });
});

describe("atribuição e condições", () => {
  test.each([
    'inteiro x = "a"',
    "inteiro x = verdadeiro",
    "cadeia s = 1",
    "cadeia s = 'a'",
    'caracter c = "a"',
    "logico b = 1",
    "se (1) { }",
    "enquanto (1) { pare }",
    "faca { } enquanto (0)",
    "para (inteiro i = 0; i; i++) { }",
  ])("recusa %s", (comandos) => {
    expect(erro(inicio(comandos))).toMatch(/Tipos incompatíveis|condição do tipo logico/);
  });

  test("inteiro e real se convertem", () => {
    expect(saida(inicio('inteiro i = 2.9\nreal r = 3\nescreva(i, " ", r)'))).toBe("2 3.0");
  });
});

describe("cadeias e caracteres", () => {
  test("logico junto de uma cadeia aparece como true ou false", () => {
    expect(saida(inicio('logico b = verdadeiro\nescreva(b, " ", "b: " + b)'))).toBe("verdadeiro b: true");
  });

  test("somar dois caracteres calcula um número, que não pode ser guardado como cadeia", () => {
    expect(saida(inicio("escreva('a' + 'b', \" \", \"\" + 'a' + 'b')"))).toBe("195 ab");
    expect(erro(inicio("cadeia s = 'a' + 'b'"))).toContain("calcula um número");
  });

  test("soma de cadeias antes da comparação precisa de parênteses", () => {
    expect(erro(inicio('cadeia a = "x", b = "y"\nse (a + b == "xy") { }'))).toContain("parênteses");
    expect(saida(inicio('cadeia a = "x", b = "y"\nescreva((a + b) == "xy")'))).toBe("verdadeiro");
  });

  test("elemento sem valor de um vetor de cadeia ou caracter", () => {
    expect(saida(inicio('cadeia v[1]\ncaracter c[1]\nescreva("[", v[0], "]", v[0] == "", " ", "x" + v[0], c[0])'))).toBe(
      "[]verdadeiro xnull\0"
    );
  });
});

describe("++ e -- no meio de uma conta", () => {
  test("no começo, a conta toda vai para a variável", () => {
    expect(saida(inicio('inteiro x = 1, y\ny = x++ + 1\nescreva(y, " ", x)'))).toBe("3 3");
  });

  test.each(["y = 1 + x++", "y = -x++", "se (x++ > 1) { }"])("recusa %s", (comando) => {
    erro(inicio(`inteiro x = 1, y = 0\n${comando}`));
  });
});

describe("vetores e matrizes", () => {
  test.each([
    "escreva(v[1.0])",
    'v["a"] = 1',
    "escreva(v)",
    "v = 1",
    "leia(v)",
    "escreva(v[0][0])",
    "escreva(m[0])",
    "escreva(n[0])",
    "inteiro t[2][2][2]",
  ])("recusa %s", (comando) => {
    erro(inicio(`inteiro v[2], m[2][2], n = 1\n${comando}`));
  });

  test.each(["n", "0", "-1", "2.0", '"a"', "verdadeiro", "16777217", "K - 1", "10 / 2"])(
    "recusa o tamanho %s",
    (tamanho) => {
      expect(erro(inicio(`const inteiro K = 5\ninteiro n = 3\ninteiro v[${tamanho}]`))).toMatch(/tamanho/i);
    }
  );

  test.each(["3", "K", "K + 1", "2 * 3", "(2 + 1) * 2"])("aceita o tamanho %s", (tamanho) => {
    expect(saida(inicio(`const inteiro K = 5\ninteiro v[${tamanho}]\nescreva(v[2])`))).toBe("0");
  });

  test("uma global precisa de tamanho", () => {
    erro("programa { inteiro v[] funcao inicio() { } }");
  });
});

describe("funções", () => {
  test.each([
    ['funcao f(inteiro a) { }', 'f("x")'],
    ["funcao f(inteiro a) { }", "inteiro v[2] f(v)"],
    ["funcao f(inteiro v[]) { }", "f(1)"],
    ["funcao f(inteiro v[]) { }", "inteiro m[2][2] f(m)"],
    ["funcao f(real v[]) { }", "inteiro v[2] f(v)"],
    ["funcao f() { }", "escreva(f())"],
    ["funcao f() { }", "inteiro x = f()"],
    ["funcao f() { }", "inteiro f = 1 f()"],
    ["funcao inteiro f() { retorne 1 }", "escreva(f)"],
  ])("recusa %s com %s", (funcoes, comandos) => {
    erro(comFuncao(funcoes, comandos));
  });

  test.each([
    'funcao inteiro f() { retorne "a" }',
    "funcao inteiro f() { retorne }",
    "funcao f() { retorne 1 }",
    "funcao inteiro f() { }",
    "funcao inteiro f(inteiro a) { se (a == 1) { retorne 1 } }",
    "funcao inteiro f() { enquanto (verdadeiro) { retorne 1 } }",
    "funcao inteiro f(inteiro a) { escolha (a) { caso 1: retorne 1 } }",
  ])("recusa %s, mesmo sem ser chamada", (funcao) => {
    erro(comFuncao(funcao, ""));
  });

  test("aceita retorno garantido por se/senao e por escolha", () => {
    const f = "funcao inteiro f(inteiro a) { se (a == 1) { retorne 1 } senao { retorne 2 } }";
    const g = "funcao inteiro g(inteiro a) { escolha (a) { caso 1: retorne 3 caso contrario: retorne 4 } }";
    expect(saida(comFuncao(`${f}\n${g}`, "escreva(f(1), f(5), g(1), g(5))"))).toBe("1234");
  });

  test("inicio não recebe parâmetros nem devolve valor, e é obrigatória", () => {
    erro("programa { funcao inicio(inteiro a) { } }");
    erro("programa { funcao inteiro inicio() { retorne 1 } }");
    erro("programa { funcao f() { } }");
  });

  test("variável passada por & é uma só para todas as chamadas", () => {
    const funcoes =
      "funcao soma(inteiro &r) { r = r + 1 } funcao h(inteiro n) { inteiro x = n soma(x) se (n > 0) { h(n - 1) } escreva(x) }";
    expect(saida(comFuncao(funcoes, "h(3)"))).toBe("1111");
  });
});

describe("escolha", () => {
  test.each([
    'cadeia a = "x" escolha (a) { caso "x": pare }',
    "real a = 1 escolha (a) { caso 1.0: pare }",
    "logico a = falso escolha (a) { caso falso: pare }",
    "inteiro a = 1 escolha (a) { caso 'a': pare }",
    "inteiro a = 1 escolha (a) { caso 1: pare caso 1: pare }",
    "inteiro a = 1 escolha (a) { caso contrario: pare caso contrario: pare }",
    "inteiro a = 1 escolha (a) { caso 1: inteiro b = 1 pare caso 2: inteiro b = 2 pare }",
    "inteiro a = 1 escolha (a) { caso 0 + 1: se (a == 1) { pare } }",
  ])("recusa %s", (comandos) => {
    erro(inicio(comandos));
  });
});

describe("nomes", () => {
  test.each(["x = 1", "leia(x)", "escreva(x)", "f()", "se (falso) { escreva(x) }"])("recusa %s sem declaração", (comando) => {
    expect(erro(inicio(comando))).toContain("não foi declarada");
  });

  test.each(["escreva", "leia", "limpa", "sorteia"])("%s é reservado", (nome) => {
    erro(inicio(`inteiro ${nome} = 1`));
    erro(comFuncao(`funcao ${nome}() { }`, ""));
  });
});
