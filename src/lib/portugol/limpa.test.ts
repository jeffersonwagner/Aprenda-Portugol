import { describe, expect, it } from "vitest";
import { erro, inicio, saida } from "./testUtils";

describe("limpa()", () => {
  it("apaga a saída exibida até aquele ponto", () => {
    expect(saida(inicio('escreva("antes\\n")\nlimpa()\nescreva("depois")'))).toBe("depois");
  });

  it("deixa o console vazio quando é o último comando", () => {
    expect(saida(inicio('escreva("antes")\nlimpa()'))).toBe("");
  });

  it("limpa também o que foi escrito por outras funções", () => {
    expect(
      saida(
        'programa { funcao f() { limpa() escreva("f") }\nfuncao inicio() { escreva("a") f() escreva("b") } }'
      )
    ).toBe("fb");
  });

  it("não interfere nas leituras", () => {
    expect(saida(inicio("inteiro x\nescreva(\"x: \")\nleia(x)\nlimpa()\nescreva(x)"), ["7"])).toBe("7");
  });

  it("não aceita parâmetros", () => {
    expect(erro(inicio("limpa(1)"))).toContain("limpa");
  });

  it("é uma palavra reservada: não pode ser redefinida como função", () => {
    expect(erro("programa { funcao limpa() { }\nfuncao inicio() { limpa() } }")).toContain("reservada");
  });
});
