import { describe, expect, it } from "vitest";
import { erro, inicio, saida } from "./testUtils";

const roda = (comandos: string) => saida(inicio(comandos));

describe("pare dentro de laços", () => {
  it("encerra enquanto", () => {
    expect(roda("inteiro i = 0\nenquanto (verdadeiro) { i++\nse (i == 4) { pare } }\nescreva(i)")).toBe("4");
  });

  it("encerra faca-enquanto", () => {
    expect(roda("inteiro i = 0\nfaca { i++\nse (i == 4) { pare } } enquanto (verdadeiro)\nescreva(i)")).toBe("4");
  });

  it("encerra para sem executar o incremento", () => {
    expect(roda('inteiro i\npara (i = 0; i < 9; i++) { se (i == 3) { pare }\nescreva(i) }\nescreva(" fim ", i)')).toBe(
      "012 fim 3"
    );
  });

  it("encerra apenas o laço mais interno", () => {
    expect(
      roda('para (inteiro i = 0; i < 2; i++) { para (inteiro j = 0; j < 9; j++) { se (j == 2) { pare }\nescreva(i, j, " ") } }')
    ).toBe("00 01 10 11 ");
  });

  it("funciona como comando único", () => {
    expect(roda('para (inteiro i = 0; i < 9; i++) se (i == 3) pare senao escreva(i)\nescreva("f")')).toBe("012f");
  });
});

describe("pare e escolha/caso", () => {
  it("num laço dentro de um caso, encerra só o laço", () => {
    expect(
      roda('escolha (1) { caso 1: para (inteiro i = 0; i < 9; i++) { se (i == 2) { pare }\nescreva(i) }\nescreva("z") pare\ncaso 2: escreva("2") }')
    ).toBe("01z");
  });

  it("num escolha dentro de um laço, encerra só o escolha", () => {
    expect(
      roda('para (inteiro i = 0; i < 3; i++) { escolha (i) { caso 1: escreva("u") pare\ncaso contrario: escreva("o") } }')
    ).toBe("ouo");
  });

  it("dentro de um se, encerra o escolha", () => {
    expect(
      roda('inteiro x = 1\nescolha (x) { caso 1: se (x == 1) { pare }\nescreva("n") pare\ncaso 2: escreva("2") }\nescreva("f")')
    ).toBe("f");
  });

  it("sem pare, a execução continua no próximo caso", () => {
    expect(roda('escolha (1) { caso 1: escreva("1")\ncaso 2: escreva("2") pare\ncaso 3: escreva("3") }')).toBe("12");
    expect(roda('escolha (1) { caso 1:\ncaso 2: escreva("1 ou 2") pare\ncaso contrario: escreva("c") }')).toBe("1 ou 2");
    expect(roda('escolha (1) { caso 1: escreva("1")\ncaso contrario: escreva("c") }')).toBe("1c");
  });

  it("caso contrario só é escolhido quando nenhum outro caso combina", () => {
    expect(roda('escolha (5) { caso contrario: escreva("c") pare\ncaso 5: escreva("5") pare }')).toBe("5");
    expect(roda('escolha (9) { caso 1: escreva("1") pare\ncaso contrario: escreva("c")\ncaso 2: escreva("2") }')).toBe("c2");
  });
});

describe("comando logo depois de pare", () => {
  it("é aceito quando o pare é o comando único de um se", () => {
    expect(roda('para (inteiro i = 0; i < 9; i++) { se (i == 3) pare\nescreva(i) }')).toBe("012");
    expect(roda('escolha (1) { caso 1: se (falso) pare\nescreva("x") pare }')).toBe("x");
  });

  it.each([
    ["num laço", 'enquanto (verdadeiro) { pare\nescreva("x") }'],
    ["num caso", 'escolha (1) { caso 1: pare\nescreva("x")\ncaso 2: escreva("2") }'],
  ])("é recusado por nunca ser executado: %s", (_, comandos) => {
    expect(erro(inicio(comandos))).toContain("nunca será executado");
  });
});

describe("pare fora de lugar", () => {
  it.each([
    ["solto na função", inicio('escreva("a")\npare')],
    ["dentro de se fora de laço", inicio("se (verdadeiro) { pare }")],
    ["depois do fim do laço", inicio("enquanto (falso) { }\npare")],
    ["em função chamada por um laço", "programa { funcao f() { pare }\nfuncao inicio() { enquanto (verdadeiro) { f() } } }"],
  ])("é recusado: %s", (_, programa) => {
    expect(erro(programa)).toContain("'pare' só pode ser usado dentro de");
  });
});
