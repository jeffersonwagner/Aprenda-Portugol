import { describe, expect, it } from "vitest";
import { erro, inicio, saida } from "./testUtils";

const roda = (conteudo: string, entradas?: string[]) => saida(`programa\n{\n${conteudo}\n}`, entradas);
const recusa = (conteudo: string) => erro(`programa\n{\n${conteudo}\n}`);

describe("variáveis globais", () => {
  it("são compartilhadas por todas as funções", () => {
    expect(roda("inteiro g = 1\nfuncao f() { g = g + 1 }\nfuncao inicio() { f() f() escreva(g) }")).toBe("3");
  });

  it("podem ser declaradas depois das funções que as usam", () => {
    expect(roda("funcao inicio() { escreva(g) }\ninteiro g = 7")).toBe("7");
  });

  it("aceitam lista, inicialização a partir de outra global e chamada de função", () => {
    expect(
      roda(
        "inteiro a = 2, b = a * 3, c\ninteiro d = f()\nfuncao inteiro f() { retorne 5 }\nfuncao inicio() { c = 1\nescreva(a, b, c, d) }"
      )
    ).toBe("2615");
  });

  it("funcionam com vetores e matrizes", () => {
    expect(
      roda(
        "inteiro v[3]\ninteiro m[][] = {{1, 2}, {3, 4}}\nfuncao f() { v[2] = v[1] * m[1][0] }\nfuncao inicio() { v[1] = 4\nf() escreva(v[2]) }"
      )
    ).toBe("12");
  });

  it("seguem a conversão e o formato de reais", () => {
    expect(roda("real r = 5\nfuncao inicio() { escreva(r) }")).toBe("5.0");
  });

  it("podem ser lidas com leia e usadas como contador de laço", () => {
    expect(roda("inteiro i\nfuncao inicio() { leia(i)\npara (i = i; i < 3; i++) escreva(i)\nescreva(i) }", ["1"])).toBe("123");
  });

  it("são ocultadas por variável local ou parâmetro de mesmo nome", () => {
    expect(roda("inteiro g = 1\nfuncao inicio() { inteiro g = 2\nescreva(g) f() }\nfuncao f() { escreva(g) }")).toBe("21");
    expect(roda("inteiro g = 1\nfuncao inicio() { f(5) escreva(g) }\nfuncao f(inteiro g) { escreva(g) g = 9 }")).toBe("51");
  });

  it("variáveis locais continuam invisíveis para as outras funções", () => {
    expect(recusa("funcao inicio() { inteiro x = 1\nf() }\nfuncao f() { escreva(x) }")).toContain("'x' não foi declarada");
  });

  it("podem vir depois de inclua biblioteca", () => {
    expect(roda("inclua biblioteca Matematica --> m\ninteiro g = 4\nfuncao inicio() { escreva(g) }")).toBe("4");
  });

  it.each([
    ["nome repetido", "inteiro a = 1\ninteiro a = 2\nfuncao inicio() { }"],
    ["nome igual ao de uma função", "inteiro f = 1\nfuncao f() { }\nfuncao inicio() { }"],
  ])("recusa %s", (_, conteudo) => {
    expect(recusa(conteudo)).toContain("já foi declarad");
  });

  it.each([
    ["uso de global declarada mais adiante na inicialização", "inteiro b = a * 3\ninteiro a = 2\nfuncao inicio() { }"],
    ["comando fora de função", 'escreva("a")\nfuncao inicio() { }'],
    ["inclua depois das declarações", "inteiro g = 4\ninclua biblioteca Matematica --> m\nfuncao inicio() { }"],
    ["variável do tipo vazio", "vazio g\nfuncao inicio() { }"],
  ])("recusa %s", (_, conteudo) => {
    recusa(conteudo);
  });
});

describe("constantes", () => {
  it("globais são visíveis em todas as funções", () => {
    expect(roda("const real PI = 3.14\nfuncao real f() { retorne PI * 2 }\nfuncao inicio() { escreva(f(), \" \", PI) }")).toBe(
      "6.28 3.14"
    );
  });

  it("servem como tamanho de vetor global", () => {
    expect(roda("const inteiro N = 3\ninteiro v[N]\nfuncao inicio() { v[2] = 1\nescreva(v[2]) }")).toBe("1");
  });

  it("aceitam valor negativo e vetor", () => {
    expect(roda("const inteiro K = -1\nconst inteiro V[] = {1 + 1, 2}\nfuncao inicio() { escreva(K, V[0]) }")).toBe("-12");
  });

  it.each([
    ["global", "const inteiro K = 3\nfuncao inicio() { K = 4 }"],
    ["local", "funcao inicio() { const inteiro K = 3\nK = 4 }"],
    ["com ++", "funcao inicio() { const inteiro K = 3\nK++ }"],
    ["com leia", "const inteiro K = 3\nfuncao inicio() { leia(K) }"],
    ["elemento de vetor", "const inteiro V[] = {1, 2}\nfuncao inicio() { V[0] = 3 }"],
    ["dentro de laço aninhado", "const inteiro K = 3\nfuncao inicio() { enquanto (falso) { se (falso) K = 4 } }"],
  ])("não podem ser alteradas: %s", (_, conteudo) => {
    expect(recusa(conteudo)).toContain("constante");
  });

  it("variável local que oculta uma constante global pode ser alterada", () => {
    expect(roda("const inteiro K = 3\nfuncao inicio() { inteiro K = 1\nK = 2\nescreva(K) }")).toBe("2");
  });

  it("exigem um valor, e não uma expressão, na declaração", () => {
    expect(recusa("const inteiro K\nfuncao inicio() { }")).toContain("deve ser inicializada");
    expect(recusa("const inteiro A = 2\nconst inteiro B = A * 3\nfuncao inicio() { }")).toContain("ao invés de uma expressão");
    expect(erro(inicio("const inteiro K = 1 + 2"))).toContain("ao invés de uma expressão");
  });
});
