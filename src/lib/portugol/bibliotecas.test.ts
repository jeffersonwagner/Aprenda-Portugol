import { describe, expect, test } from "vitest";
import { erro, saida } from "./testUtils";

// Casos conferidos no núcleo oficial do Portugol Studio (verificacao/programas/bibliotecas)

const com = (comandos: string) => `programa {
  inclua biblioteca Util --> u
  inclua biblioteca Texto --> tx
  inclua biblioteca Matematica --> mat
  funcao inicio() { ${comandos} }
}`;

describe("Matematica", () => {
  test.each([
    ["mat.potencia(2, 3)", "8.0"],
    ["mat.raiz(27, 3)", "3.0"],
    ["mat.raiz(-4, 2)", "NaN"],
    ["mat.arredondar(3.14159, 2)", "3.14"],
    ["mat.arredondar(2.5, 0)", "3.0"],
    ["mat.arredondar(-2.5, 0)", "-2.0"],
    ["mat.arredondar(-0.2, 0)", "0.0"],
    ["mat.arredondar(123456789012345678901.5, 0)", "9.223372036854776E18"],
    ["mat.logaritmo(8, 2)", "3.0"],
    ["mat.seno(0)", "0.0"],
    ["mat.cosseno(mat.PI)", "-1.0"],
    ["mat.tangente(0)", "0.0"],
    ["mat.valor_absoluto(-3)", "3.0"],
    ["mat.maior_numero(2, 7)", "7.0"],
    ["mat.menor_numero(2, 7.5)", "2.0"],
    ["mat.PI", "3.141592653589793"],
    ["-mat.potencia(2, 2) + 1", "-3.0"],
  ])("%s", (expressao, esperado) => {
    expect(saida(com(`escreva(${expressao})`))).toBe(esperado);
  });
});

describe("Texto", () => {
  test.each([
    ['tx.numero_caracteres("ação é")', "6"],
    ['tx.caixa_alta("Olá")', "OLÁ"],
    ['tx.caixa_baixa("OLÁ")', "olá"],
    ['tx.substituir("banana", "a", "o")', "bonono"],
    ['tx.substituir("a.b", ".", "$&")', "a$&b"],
    ['tx.substituir("abc", "", "-")', "-a-b-c-"],
    ["tx.preencher_a_esquerda('0', 5, \"42\")", "00042"],
    ["tx.preencher_a_esquerda('0', 2, \"423\")", "423"],
    ['tx.obter_caracter("abc", 1)', "b"],
    ['tx.posicao_texto("na", "banana", 3)', "4"],
    ['tx.posicao_texto("x", "banana", 0)', "-1"],
    ['tx.posicao_texto("", "banana", 20)', "6"],
    ['tx.extrair_subtexto("salgado", 1, 5)', "alga"],
  ])("%s", (expressao, esperado) => {
    expect(saida(com(`escreva(${expressao})`))).toBe(esperado);
  });

  test.each([
    'tx.obter_caracter("abc", 3)',
    'tx.obter_caracter("abc", -1)',
    'tx.extrair_subtexto("abc", 2, 1)',
    'tx.extrair_subtexto("abc", 0, 4)',
  ])("%s falha ao executar", (expressao) => {
    expect(erro(com(`escreva(${expressao})`))).toMatch(/posição|índice/i);
  });

  test("cadeia sem valor falha ao executar", () => {
    expect(erro(com("cadeia v[1] escreva(tx.numero_caracteres(v[0]))"))).toContain("sem valor");
  });
});

describe("Util", () => {
  test("tamanho de vetores e matrizes de qualquer tipo", () => {
    expect(
      saida(com("inteiro a[3] cadeia b[2] logico m[4][5] escreva(u.numero_elementos(a), u.numero_elementos(b), u.numero_linhas(m), u.numero_colunas(m))"))
    ).toBe("3245");
  });

  test.each([
    "inteiro a[3][2] escreva(u.numero_elementos(a))",
    "inteiro a[3] escreva(u.numero_linhas(a))",
    "inteiro a = 1 escreva(u.numero_elementos(a))",
    "const inteiro A[] = {1} escreva(u.numero_elementos(A))",
  ])("recusa %s", (comandos) => {
    erro(com(comandos));
  });

  test.each(["u.sorteia", "sorteia"])("%s fica entre o mínimo e o máximo, incluindo os dois", (sorteia) => {
    const linhas = saida(com(`para (inteiro i = 0; i < 300; i++) { escreva(${sorteia}(-1, 1), "\\n") }`)).trim().split("\n");
    expect([...new Set(linhas)].sort()).toEqual(["-1", "0", "1"]);
  });

  test.each(["u.sorteia(5, 1)", "u.sorteia(5, 5)", "u.sorteia(0, 2147483647)", "u.sorteia(1.5, 2.5)", "sorteia(1)", "sorteia(3, 3)"])(
    "recusa %s",
    (chamada) => {
      erro(com(`escreva(${chamada})`));
    }
  );

  test("aguarde não trava a página, mas conta no tempo decorrido", () => {
    const antes = Date.now();
    expect(saida(com("inteiro t = u.tempo_decorrido() u.aguarde(5000) escreva(u.tempo_decorrido() - t >= 5000)"))).toBe("verdadeiro");
    expect(Date.now() - antes).toBeLessThan(2000);
    erro(com("u.aguarde(-1)"));
  });
});

describe("uso", () => {
  const programa = (inclusoes: string, comandos: string) => `programa { ${inclusoes} funcao inicio() { ${comandos} } }`;

  test("com ou sem apelido, e pelo nome mesmo tendo apelido", () => {
    expect(saida(programa("inclua biblioteca Matematica", "escreva(Matematica.PI)"))).toBe("3.141592653589793");
    expect(saida(programa("inclua biblioteca Matematica-->m", "escreva(Matematica.PI == m.PI)"))).toBe("verdadeiro");
  });

  test("o apelido pode ser igual ao nome de uma variável", () => {
    expect(saida(programa("inclua biblioteca Matematica --> m", "inteiro m = 1 escreva(m, m.potencia(m, 1))"))).toBe("11.0");
  });

  test.each([
    ["", "escreva(mat.PI)"],
    ["", "escreva(u.sorteia(1, 2))"],
    ["inclua biblioteca Foguete --> f", ""],
    ["inclua biblioteca Util --> u inclua biblioteca Util --> v", ""],
    ["inclua biblioteca Util --> u inclua biblioteca Texto --> u", ""],
    ["inclua biblioteca Util -> u", ""],
    ["inclua biblioteca Util --> u", "escreva(u.voar())"],
    ["inclua biblioteca Util --> u", "inteiro Util = 1 escreva(u.sorteia(1, 2))"],
    ["inclua biblioteca Matematica --> m", "escreva(m.E)"],
    ["inclua biblioteca Matematica --> m", "m.PI = 3.0"],
    ["inclua biblioteca Matematica --> m", "leia(m.PI)"],
    ["inclua biblioteca Matematica --> m", "inteiro v[m.PI]"],
    ["inclua biblioteca Matematica --> m", 'escreva(m.raiz("4", 2))'],
    ["inclua biblioteca Matematica --> m", "escreva(m.raiz(4))"],
    ["inclua biblioteca Util --> u", "inteiro a[2], n = 2 escolha (n) { caso u.numero_elementos(a): escreva(1) }"],
  ])("recusa: %s | %s", (inclusoes, comandos) => {
    erro(programa(inclusoes, comandos));
  });

  test("biblioteca que o app não tem pode ser incluída, mas não usada", () => {
    expect(saida(programa("inclua biblioteca Graficos --> g", 'escreva("ok")'))).toBe("ok");
    expect(erro(programa("inclua biblioteca Graficos --> g", "g.iniciar_modo_grafico(verdadeiro)"))).toContain("ainda não está disponível");
  });
});
