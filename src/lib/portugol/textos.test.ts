import { describe, expect, test } from "vitest";
import { erro, inicio, saida } from "./testUtils";

describe("sequências com barra invertida", () => {
  test("numa cadeia, valem as mesmas do Portugol Studio", () => {
    expect(saida(inicio(String.raw`escreva("a\tb\nc\"d\\e")`))).toBe('a\tb\nc"d\\e');
  });

  test.each([String.raw`"\q"`, String.raw`"\u0041"`, String.raw`"\'"`, String.raw`"\0"`])("recusa %s", (cadeia) => {
    expect(erro(inicio(`escreva(${cadeia})`))).toContain("barra invertida");
  });

  test("num caracter, sobra só a barra", () => {
    expect(saida(inicio(String.raw`escreva('\n', '\t', '\'', '\\')`))).toBe("\\\\\\\\");
  });
});

test("uma cadeia precisa terminar na mesma linha", () => {
  expect(erro(inicio('escreva("a\nb")'))).toContain("mesma linha");
});

test("nomes não têm acento", () => {
  expect(erro(inicio("inteiro número = 1"))).toContain("acento");
});

describe("valores digitados em leia", () => {
  const leia = (tipo: string) => inicio(`${tipo} x\nleia(x)\nescreva(x)`);

  test.each([
    ["inteiro", "-7", "-7"],
    ["inteiro", "+7", "7"],
    ["real", "2.5", "2.5"],
    ["real", "3", "3.0"],
    ["real", "1e3", "1000.0"],
    ["logico", "verdadeiro", "verdadeiro"],
    ["logico", "falso", "falso"],
    ["caracter", "z", "z"],
    ["cadeia", " a b ", " a b "],
  ])("%s aceita '%s'", (tipo, entrada, esperado) => {
    expect(saida(leia(tipo), [entrada])).toBe(esperado);
  });

  test.each([
    ["inteiro", "12abc"],
    ["inteiro", "2.5"],
    ["inteiro", "2147483648"],
    ["inteiro", ""],
    ["real", "2,5"],
    ["real", "dois"],
    ["logico", "sim"],
    ["caracter", ""],
  ])("%s recusa '%s'", (tipo, entrada) => {
    expect(erro(leia(tipo), [entrada])).toContain("Entrada inválida");
  });
});
