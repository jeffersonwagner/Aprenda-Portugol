import { describe, expect, it } from "vitest";
import { erro, inicio, saida } from "./testUtils";

const roda = (comandos: string) => saida(inicio(comandos));
const recusa = (comandos: string) => erro(inicio(comandos));

describe("inicialização de vetor com chaves", () => {
  it("infere o tamanho em v[] = {...}", () => {
    expect(roda('inteiro v[] = {1, 3, 5}\npara (inteiro i = 0; i < 3; i++) { escreva(v[i], " ") }')).toBe("1 3 5 ");
    expect(recusa("inteiro v[] = {1, 3, 5}\nescreva(v[3])")).toContain("tamanho 3");
  });

  it("aceita o tamanho explícito, literal ou constante", () => {
    expect(roda("inteiro v[3] = {1, 3, 5}\nescreva(v[2])")).toBe("5");
    expect(roda("const inteiro N = 3\ninteiro v[N] = {1, 3, 5}\nescreva(v[1])")).toBe("3");
  });

  it("aceita expressões como elementos", () => {
    expect(roda('inteiro a = 2\ninteiro v[] = {a, a * 2, -1}\nescreva(v[0], " ", v[1], " ", v[2])')).toBe("2 4 -1");
  });

  it("funciona com os demais tipos", () => {
    expect(roda('real v[] = {1.0, 2.5}\nescreva(v[0], " ", v[1])')).toBe("1.0 2.5");
    expect(roda('cadeia v[] = {"a", "b"}\nescreva(v[1])')).toBe("b");
    expect(roda("caracter v[] = {'a', 'b'}\nescreva(v[1])")).toBe("b");
    expect(roda("logico v[] = {verdadeiro, falso}\nescreva(v[1])")).toBe("falso");
  });

  it("pode aparecer numa lista de declarações", () => {
    expect(roda("inteiro a = 1, v[] = {4, 5}, b = 2\nescreva(a, v[1], b)")).toBe("152");
  });

  it("cria um vetor novo a cada execução da declaração", () => {
    expect(roda('para (inteiro i = 0; i < 2; i++) { inteiro v[2] = {i, 0}\nv[1] = v[1] + 1\nescreva(v[0], v[1], " ") }')).toBe(
      "01 11 "
    );
  });

  it.each([
    ["elementos de menos", "inteiro v[3] = {1, 3}"],
    ["elementos de mais", "inteiro v[3] = {1, 3, 5, 7}"],
    ["lista vazia com tamanho", "inteiro v[3] = {}"],
  ])("recusa %s", (_, declaracao) => {
    expect(recusa(declaracao)).toContain("deve possuir 3 elementos");
  });

  it.each([
    ["inteiro em vetor real", "real v[] = {1, 2}"],
    ["tipos misturados", "real v[] = {1.0, 2}"],
    ["real em vetor inteiro", "inteiro v[] = {1.5}"],
    ["cadeia em vetor inteiro", 'inteiro v[] = {"a"}'],
    ["caracter em vetor de cadeia", "cadeia v[] = {'a'}"],
  ])("recusa %s", (_, declaracao) => {
    expect(recusa(declaracao)).toContain("Tipos incompatíveis");
  });

  it.each([
    ["valor sem chaves", "inteiro v[3] = 5"],
    ["chaves em variável simples", "inteiro x = {1}"],
    ["vírgula sobrando", "inteiro v[] = {1, 2,}"],
    ["chaves fora da declaração", "inteiro v[2]\nv = {1, 2}"],
    ["matriz em vetor", "inteiro v[] = {{1, 2}}"],
  ])("recusa %s", (_, comandos) => {
    recusa(comandos);
  });
});

describe("inicialização de matriz com chaves", () => {
  it.each([
    ["tamanho explícito", "inteiro m[2][3] = {{1, 2, 3}, {4, 5, 6}}"],
    ["tamanho inferido", "inteiro m[][] = {{1, 2, 3}, {4, 5, 6}}"],
    ["só linhas", "inteiro m[2][] = {{1, 2, 3}, {4, 5, 6}}"],
    ["só colunas", "inteiro m[][3] = {{1, 2, 3}, {4, 5, 6}}"],
  ])("aceita %s", (_, declaracao) => {
    expect(roda(`${declaracao}\nescreva(m[0][1], m[1][0], m[1][2])`)).toBe("246");
  });

  it("aceita linhas de tamanhos diferentes quando as colunas são inferidas", () => {
    expect(roda("inteiro m[][] = {{1, 2}, {3}}\nescreva(m[1][0])")).toBe("3");
  });

  it("recusa quantidade errada de linhas ou de colunas", () => {
    expect(recusa("inteiro m[3][2] = {{1, 2}, {3, 4}}")).toContain("deve possuir 3 linhas");
    expect(recusa("inteiro m[1][2] = {{1, 2}, {3, 4}}")).toContain("deve possuir 1 linha");
    expect(recusa("inteiro m[2][2] = {{1, 2}, {3}}")).toContain("deve possuir 2 elementos");
  });

  it.each([
    ["lista plana", "inteiro m[2][2] = {1, 2, 3, 4}"],
    ["lista vazia", "inteiro m[][] = {}"],
    ["tipos misturados", "real m[][] = {{1.0, 2.0}, {3, 4}}"],
  ])("recusa %s", (_, declaracao) => {
    recusa(declaracao);
  });
});

// Saídas conferidas no núcleo oficial do Portugol Studio (verificacao/programas/sondas-7, tini_*)
describe("vetor e matriz com o tamanho numa conta e os valores entre chaves", () => {
  it("a quantidade de valores é conferida", () => {
    expect(erro(inicio("inteiro v[1 + 1] = {1, 2, 3}"))).toContain("deve possuir 2 elementos, mas possui 3");
    expect(erro(inicio("const inteiro N = 2\ninteiro v[N * 2] = {1, 2, 3}"))).toContain("deve possuir 4 elementos");
    expect(erro(inicio("inteiro m[1 + 1][1 + 1] = {{1, 2}}"))).toContain("deve possuir 2 linhas");
    expect(saida(inicio("const inteiro N = 2\ninteiro v[N * 2] = {1, 2, 3, 4}\nescreva(v[3])"))).toBe("4");
  });

  it("vale a conta com os lados trocados, e o vetor fica com os valores dados", () => {
    expect(saida(inicio("inteiro v[2 - 5] = {1, 2, 3}\nescreva(v[2])"))).toBe("3");
  });

  it("a conta dá a volta em 32 bits", () => {
    expect(erro(inicio("inteiro v[100000 * 100000]"))).toContain("máximo");
    erro(inicio("inteiro v[1 / 0]"));
  });
});
