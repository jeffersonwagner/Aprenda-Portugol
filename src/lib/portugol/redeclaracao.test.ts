import { describe, expect, it } from "vitest";
import { erro, inicio, saida } from "./testUtils";

describe("redeclaração de variáveis", () => {
  it.each([
    ["no mesmo bloco", inicio("inteiro idade = 25\ninteiro idade\nidade = 25")],
    ["com outro tipo", inicio("inteiro a = 1\nreal a = 2.0")],
    ["na mesma lista", inicio("inteiro a = 1, a = 2")],
    ["em bloco interno", inicio("inteiro a = 1\nse (verdadeiro) { inteiro a = 2 }")],
    ["na variável do para", inicio("inteiro i = 5\npara (inteiro i = 0; i < 2; i++) { }")],
    ["dentro do corpo do para", inicio("para (inteiro i = 0; i < 2; i++) { inteiro i = 3 }")],
    ["dentro de um caso", inicio("inteiro z = 0\nescolha (1) { caso 1: inteiro z = 1 }")],
    ["em dois casos do mesmo escolha", inicio("escolha (1) { caso 1: inteiro z = 1 pare\ncaso 2: inteiro z = 2 }")],
    ["de um parâmetro", "programa { funcao f(inteiro a) { inteiro a = 2 }\nfuncao inicio() { f(1) } }"],
    ["entre parâmetros", "programa { funcao f(inteiro a, inteiro a) { }\nfuncao inicio() { f(1, 2) } }"],
  ])("é recusada %s", (_, programa) => {
    expect(erro(programa)).toContain("já foi declarado");
  });

  it("o mesmo nome pode ser usado em blocos separados", () => {
    expect(
      saida(inicio("se (verdadeiro) { inteiro a = 2\nescreva(a) }\nse (verdadeiro) { inteiro a = 3\nescreva(a) }\ninteiro a = 4\nescreva(a)"))
    ).toBe("234");
  });

  it("dois laços seguidos podem usar o mesmo contador", () => {
    expect(
      saida(inicio("para (inteiro i = 0; i < 2; i++) { escreva(i) }\npara (inteiro i = 0; i < 2; i++) { escreva(i) }"))
    ).toBe("0101");
  });

  it("maiúsculas e minúsculas diferenciam nomes", () => {
    expect(saida(inicio("inteiro a = 1\ninteiro A = 2\nescreva(a, A)"))).toBe("12");
  });
});
