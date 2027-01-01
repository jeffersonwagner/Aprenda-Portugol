import { describe, expect, it } from "vitest";
import { erro, inicio, saida } from "./testUtils";

const escreve = (expressao: string) => saida(inicio(`escreva(${expressao})`));

// Valores esperados obtidos executando os mesmos programas no núcleo do
// Portugol Studio, que imprime reais com Double.toString do Java.
describe("impressão de valores do tipo real", () => {
  it.each([
    ["13.0", "13.0"],
    ["0.1 + 0.2", "0.30000000000000004"],
    ["1.0 / 3", "0.3333333333333333"],
    ["100.0 * 1.1", "110.00000000000001"],
    ["3.0 * 2", "6.0"],
    ["2 + 3.0", "5.0"],
    ["10 / 4 * 1.0", "2.0"],
    ["(1 + 2) / 2.0", "1.5"],
    ["0.001", "0.001"],
    ["1234567.125", "1234567.125"],
  ])("%s → %s", (expressao, esperado) => {
    expect(escreve(expressao)).toBe(esperado);
  });

  it.each([
    ["9999999.0", "9999999.0"],
    ["10000000.0", "1.0E7"],
    ["12345678.9", "1.23456789E7"],
    ["1.0 * 1000000 * 1000000", "1.0E12"],
    ["0.0001", "1.0E-4"],
    ["0.00012345", "1.2345E-4"],
  ])("usa notação científica fora de [0.001, 10000000): %s → %s", (expressao, esperado) => {
    expect(escreve(expressao)).toBe(esperado);
  });

  it("preserva o sinal, inclusive do zero", () => {
    expect(escreve("-3.0")).toBe("-3.0");
    expect(escreve("-0.0")).toBe("-0.0");
  });

  it("mostra Infinity e NaN na divisão real por zero", () => {
    expect(saida(inicio('real a = 1.0\nreal z = 0.0\nescreva(a / z, " ", -a / z, " ", z / z)'))).toBe(
      "Infinity -Infinity NaN"
    );
    expect(escreve("5.0 / 0")).toBe("Infinity");
  });

  it("concatena reais com o mesmo formato", () => {
    expect(saida(inicio('real x = 2.0\ncadeia s = "v=" + x\nescreva(s)'))).toBe("v=2.0");
    expect(escreve('"a" + 1.0 + 2')).toBe("a1.02");
  });
});

describe("inteiros continuam sem casa decimal", () => {
  it.each([
    ["13", "13"],
    ["7 / 2", "3"],
    ["-7 / 2", "-3"],
    ["-7 % 3", "-1"],
  ])("%s → %s", (expressao, esperado) => {
    expect(escreve(expressao)).toBe(esperado);
  });

  it("divisão inteira por zero continua sendo erro", () => {
    expect(erro(inicio("inteiro a = 1\ninteiro b = 0\nescreva(a / b)"))).toContain("Divisão por zero");
  });
});

describe("conversão entre inteiro e real", () => {
  it("inteiro atribuído a real vira real", () => {
    expect(
      saida(inicio('real a = 5\nreal b\nb = 7\na = a / 2\nescreva(a, " ", b, " ", b * 2, " ", b + 1)'))
    ).toBe("2.5 7.0 14.0 8.0");
  });

  it("a divisão é inteira antes da conversão", () => {
    expect(saida(inicio("inteiro a = 7\ninteiro b = 2\nreal c = a / b\nescreva(c)"))).toBe("3.0");
  });

  it("zero inteiro negativado vira 0.0", () => {
    expect(saida(inicio('inteiro a = 0\nreal c = a * -1\nescreva(c, " ", -a)'))).toBe("0.0 0");
  });

  it("real atribuído a inteiro perde a parte decimal", () => {
    expect(saida(inicio('real r = 7.9\ninteiro a = r\nescreva(a)\na = -7.9\nescreva(" ", a)'))).toBe("7 -7");
  });

  it("vale para elementos de vetor e para o valor inicial deles", () => {
    expect(saida(inicio('real v[3]\nv[0] = 1\nv[1] = 2.5\nescreva(v[0], " ", v[1], " ", v[2])'))).toBe(
      "1.0 2.5 0.0"
    );
  });

  it("vale para parâmetros e retornos de função", () => {
    expect(
      saida(
        'programa {\nfuncao real f(real x) { retorne x }\nfuncao real h() { retorne 3 }\nfuncao inteiro t(inteiro x) { retorne (x + 0.5) }\nfuncao inicio() { escreva(f(4), " ", h(), " ", f(2) / 4, " ", t(2.7)) }\n}'
      )
    ).toBe("4.0 3.0 0.5 2");
  });

  it("vale para valores lidos com leia", () => {
    expect(saida(inicio('real x\nleia(x)\nescreva(x, " ")\nleia(x)\nescreva(x)'), ["3", "7.5"])).toBe("3.0 7.5");
  });

  it("vale para ++ e --", () => {
    expect(saida(inicio('real x = 1.5\nx++\nescreva(x, " ")\nx--\nx--\nescreva(x)'))).toBe("2.5 0.5");
  });

  it("compara inteiro com real pelo valor", () => {
    expect(saida(inicio('real x = 2.0\nescreva(x == 2, " ", 2 == x, " ", x != 2)'))).toBe(
      "verdadeiro verdadeiro falso"
    );
  });
});
