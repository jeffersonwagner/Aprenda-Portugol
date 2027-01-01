import { describe, expect, test } from "vitest";
import { erro, inicio, saida } from "./testUtils";

// Saídas conferidas no núcleo oficial do Portugol Studio (verificacao/programas/sondas-3 e sondas-4)

describe("números e sinais", () => {
  test("+ na frente de um valor não muda nada", () => {
    expect(saida(inicio('inteiro x = 3\nescreva(+x, " ", 2 + +x, " ", -+x)'))).toBe("3 5 -3");
  });

  test("real pode começar ou terminar com ponto", () => {
    expect(saida(inicio('escreva(.5, " ", 5., " ", 1. + .25)'))).toBe("0.5 5.0 1.25");
  });

  test("dois pontos no mesmo número são recusados", () => {
    erro(inicio("escreva(1.2.3)"));
  });
});

describe("atribuição composta, ++ e --", () => {
  test("+=, -=, *= e /= equivalem à conta por extenso", () => {
    expect(
      saida(inicio('inteiro x = 10\nx += 5\nescreva(x, " ")\nx -= 3\nescreva(x, " ")\nx *= 2\nescreva(x, " ")\nx /= 5\nescreva(x)'))
    ).toBe("15 12 24 4");
  });

  test("sem parênteses, a conta do lado direito se mistura à operação", () => {
    // O Portugol Studio calcula x = x * 3 + 4, e não x = x * (3 + 4)
    expect(saida(inicio("inteiro x = 2\nx *= 3 + 4\nescreva(x)"))).toBe("10");
    expect(saida(inicio("inteiro x = 2\nx *= (3 + 4)\nescreva(x)"))).toBe("14");
  });

  test("somar a uma cadeia calcula primeiro o lado direito", () => {
    expect(saida(inicio('cadeia s = "s"\ns += 5 - 1\nescreva(s)'))).toBe("s4");
  });

  test("funciona em elemento de vetor e converte para o tipo da variável", () => {
    expect(saida(inicio('inteiro v[2], x = 10\nv[1] += 7\nx -= 0.5\nescreva(v[1], " ", x)'))).toBe("7 9");
  });

  test("%= não existe", () => {
    erro(inicio("inteiro x = 5\nx %= 2"));
  });

  test("++ e -- podem vir antes ou depois e devolvem sempre o novo valor", () => {
    expect(saida(inicio('inteiro x = 1\n++x\nescreva(x, " ", x++, " ", ++x, " ", x--, " ", x)'))).toBe("2 3 4 3 3");
  });

  test("podem ser usados no índice", () => {
    expect(saida(inicio("inteiro v[2], i = 0\nv[i++] = 5\nescreva(v[0], v[1], i)"))).toBe("051");
  });

  test("atribuição como argumento vale o novo valor", () => {
    expect(saida(inicio('inteiro x = 1\nescreva(x = 5, " ", x)'))).toBe("5 5");
  });

  test("atribuição encadeada é recusada", () => {
    erro(inicio("inteiro x, y\nx = y = 5"));
  });
});

describe("leia com vários alvos", () => {
  test("lê na ordem, e um alvo já pode usar o anterior", () => {
    expect(saida(inicio('inteiro i, v[3]\nleia(i, v[i])\nescreva(i, " ", v[2])'), ["2", "9"])).toBe("2 9");
  });

  test("leia() e escreva() sem nada entre parênteses são recusados", () => {
    erro(inicio("leia()"));
    erro(inicio("escreva()"));
  });
});

describe("para", () => {
  test("aceita só o nome de uma variável já iniciada e várias variáveis na declaração", () => {
    expect(saida(inicio("inteiro i = 1\npara (i; i < 3; i++) { escreva(i) }"))).toBe("12");
    expect(saida(inicio('para (inteiro i = 0, j = 5; i < j; i += 2) { escreva(i, j, " ") }'))).toBe("05 25 45 ");
  });

  test("exige condição e incremento", () => {
    erro(inicio("para (inteiro i = 0; ; i++) { pare }"));
    erro(inicio("para (inteiro i = 0; i < 2; ) { i++ }"));
  });
});

describe("casos do escolha", () => {
  const comEscolha = (casos: string, valor = 1) => inicio(`inteiro a = ${valor}\nescolha (a) { ${casos} }`);

  test("o bloco do caso pode ter chaves", () => {
    expect(saida(comEscolha('caso 1: { escreva("a") pare } caso 2: { escreva("b") }'))).toBe("a");
  });

  test("pare depois das chaves é aceito, mas não interrompe a queda para o próximo caso", () => {
    expect(saida(comEscolha('caso 1: { escreva("a") } pare caso 2: { escreva("b") }'))).toBe("ab");
  });

  test("outro comando depois das chaves é recusado", () => {
    erro(comEscolha('caso 1: { escreva("a") } escreva("b")'));
  });

  test("com um caso que não é valor literal, cada caso é testado em ordem, sem queda", () => {
    expect(saida(comEscolha('caso 0 + 1: escreva("a") caso 2: escreva("b") caso contrario: escreva("c")'))).toBe("ac");
  });
});

test("vetor sem tamanho é aceito enquanto não é usado", () => {
  expect(saida(inicio('inteiro v[], m[][]\nescreva("ok")'))).toBe("ok");
});

test("palavras da linguagem não servem como nome", () => {
  erro(inicio("inteiro para = 1"));
});
