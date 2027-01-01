import { describe, expect, test } from "vitest";
import { erro, saida } from "./testUtils";

// Casos conferidos no núcleo oficial do Portugol Studio (verificacao/programas/bibliotecas)

const com = (comandos: string) => `programa {
  inclua biblioteca Util --> u
  inclua biblioteca Texto --> tx
  inclua biblioteca Matematica --> mat
  inclua biblioteca Tipos --> t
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

describe("Tipos", () => {
  test.each([
    ['t.cadeia_para_inteiro("-34", 10)', "-34"],
    ['t.cadeia_para_inteiro("0b1001", 2)', "9"],
    ['t.cadeia_para_inteiro("0xFF", 16)', "255"],
    // Passa de 32 bits e dá a volta, sem erro
    ['t.cadeia_para_inteiro("2147483648", 10)', "-2147483648"],
    ['t.cadeia_para_inteiro("4294967296", 10)', "0"],
    ['t.cadeia_para_inteiro("FFFFFFFF", 16)', "-1"],
    ['t.cadeia_para_real("7.5")', "7.5"],
    ['t.cadeia_para_real(" 3 ")', "3.0"],
    ['t.cadeia_para_real("1e3")', "1000.0"],
    ['t.cadeia_para_logico("falso")', "falso"],
    ['t.cadeia_para_caracter("a")', "a"],
    ["t.inteiro_para_cadeia(-5, 10)", "-5"],
    ["t.inteiro_para_cadeia(5, 2)", "00000000000000000000000000000101"],
    ["t.inteiro_para_cadeia(-1, 16)", "FFFFFFFF"],
    ["t.inteiro_para_cadeia(255, 16)", "000000FF"],
    ["t.inteiro_para_caracter(7)", "7"],
    ["t.inteiro_para_logico(-3)", "falso"],
    ["t.inteiro_para_real(3)", "3.0"],
    ["t.caracter_para_cadeia('x')", "x"],
    ["t.caracter_para_inteiro('7')", "7"],
    ["t.caracter_para_logico('s')", "verdadeiro"],
    ["t.logico_para_cadeia(1 > 2)", "falso"],
    ["t.logico_para_inteiro(verdadeiro)", "1"],
    ["t.logico_para_caracter(falso)", "N"],
    ["t.real_para_cadeia(5)", "5.0"],
    ["t.real_para_inteiro(-1.9)", "-1"],
    ["t.real_para_inteiro(3000000000.0)", "2147483647"],
  ])("%s", (expressao, esperado) => {
    expect(saida(com(`escreva(${expressao})`))).toBe(esperado);
  });

  test.each([
    ['t.cadeia_e_inteiro("12", 10)', true],
    ['t.cadeia_e_inteiro("+5", 10)', false],
    ['t.cadeia_e_inteiro("12\\n", 10)', true],
    ['t.cadeia_e_inteiro("102", 2)', false],
    ['t.cadeia_e_inteiro("0xFF", 16)', true],
    ['t.cadeia_e_real("1.5")', true],
    ['t.cadeia_e_real("1")', false],
    ['t.cadeia_e_real("1,5")', false],
    ['t.cadeia_e_logico("falso")', true],
    ['t.cadeia_e_logico("Falso")', false],
    // Basta começar com verdadeiro ou terminar com falso
    ['t.cadeia_e_logico("verdadeiros")', true],
    ['t.cadeia_e_caracter("ab")', false],
    ["t.caracter_e_inteiro('5')", true],
    ["t.caracter_e_logico('V')", false],
    ["t.inteiro_e_caracter(10)", false],
  ])("%s", (expressao, esperado) => {
    expect(saida(com(`escreva(${expressao})`))).toBe(esperado ? "verdadeiro" : "falso");
  });

  test.each([
    ['t.cadeia_para_inteiro("12a", 10)', "não é um número inteiro"],
    ['t.cadeia_para_inteiro("", 10)', "não é um número inteiro"],
    ['t.cadeia_para_inteiro("1.5", 10)', "não é um número inteiro"],
    ['t.cadeia_para_inteiro("9223372036854775808", 10)', "não é um número inteiro"],
    ['t.cadeia_para_inteiro("17", 8)', "base"],
    ['t.cadeia_e_inteiro("17", 8)', "base"],
    ["t.inteiro_para_cadeia(5, 8)", "base"],
    ['t.cadeia_para_real("1,5")', "não é um número real"],
    ['t.cadeia_para_logico("Verdadeiro")', "não é um valor lógico"],
    ['t.cadeia_para_caracter("ab")', "não é um caracter"],
    ["t.inteiro_para_caracter(10)", "não é um caracter"],
    ["t.caracter_para_logico('V')", "não é um valor lógico"],
  ])("%s falha ao executar", (expressao, mensagem) => {
    expect(erro(com(`escreva(${expressao})`))).toContain(mensagem);
  });

  test.each(["t.cadeia_para_inteiro(12, 10)", 't.cadeia_para_inteiro("12")', "t.logico_para_inteiro(1)", 't.caracter_para_inteiro("1")'])(
    "recusa %s",
    (expressao) => {
      erro(com(`escreva(${expressao})`));
    }
  );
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
