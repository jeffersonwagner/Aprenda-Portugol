import { describe, expect, it } from "vitest";
import { erro, saida } from "./testUtils";

/** Saídas e recusas conferidas executando os mesmos programas no núcleo oficial do Portugol Studio. */
function programa(funcoes: string, comandos: string): string {
  return `programa\n{\n${funcoes}\n  funcao inicio()\n  {\n${comandos}\n  }\n}`;
}

const ALTERA = "funcao altera(inteiro &a) { a = 9 }";

describe("parâmetro escalar com &", () => {
  it("altera a variável de quem chamou", () => {
    const troca = "funcao troca(inteiro &a, inteiro &b) { inteiro t = a a = b b = t }";
    expect(saida(programa(troca, "inteiro x = 1, y = 2 troca(x, y) escreva(x, \" \", y)"))).toBe("2 1");
  });

  it("altera variável global", () => {
    expect(saida(programa(`inteiro g = 1 ${ALTERA}`, "altera(g) escreva(g)"))).toBe("9");
  });

  it("vale para cadeia e lógico", () => {
    const f = 'funcao f(cadeia &s, logico &l) { s = s + "!" l = nao l }';
    expect(saida(programa(f, 'cadeia s = "oi" logico l = falso f(s, l) escreva(s, l)'))).toBe("oi!verdadeiro");
  });

  it("guarda o valor no tipo da variável original", () => {
    expect(saida(programa("funcao f(real &r) { r = 2 }", "real x = 1.5 f(x) escreva(x)"))).toBe("2.0");
  });

  it("funciona repassado de uma função para outra", () => {
    const fs = "funcao g(inteiro &n) { n = n + 10 } funcao f(inteiro &m) { g(m) m = m * 2 }";
    expect(saida(programa(fs, "inteiro x = 1 f(x) escreva(x)"))).toBe("22");
  });

  it("funciona em recursão", () => {
    const conta =
      "funcao conta(inteiro n, inteiro &total) { se (n > 0) { total = total + n conta(n - 1, total) } }";
    expect(saida(programa(conta, "inteiro t = 0 conta(4, t) escreva(t)"))).toBe("10");
  });

  it("dois parâmetros podem apontar para a mesma variável", () => {
    const f = 'funcao f(inteiro &a, inteiro &b) { a = a + 1 b = b * 10 escreva(a, " ", b, " ") }';
    expect(saida(programa(f, "inteiro x = 1 f(x, x) escreva(x)"))).toBe("20 20 20");
  });

  it("aceita a variável entre parênteses", () => {
    expect(saida(programa(ALTERA, "inteiro x = 1 altera((x)) escreva(x)"))).toBe("9");
  });

  it("sem &, o parâmetro continua sendo uma cópia", () => {
    const f = 'funcao f(inteiro a, inteiro &b) { b = 5 a = a + 1 escreva(a, " ") }';
    expect(saida(programa(f, "inteiro x = 1 f(x, x) escreva(x)"))).toBe("2 5");
  });

  it("matriz com & continua por referência", () => {
    const f = "funcao f(inteiro &m[][]) { m[0][1] = 9 }";
    expect(saida(programa(f, "inteiro m[][] = {{1, 2}, {3, 4}} f(m) escreva(m[0][1])"))).toBe("9");
  });
});

describe("argumento recusado por um parâmetro com &", () => {
  it.each([
    ["literal", "altera(3)"],
    ["expressão", "inteiro x = 1 altera(x + 1)"],
    ["elemento de vetor", "inteiro v[] = {1, 2} altera(v[1])"],
    ["resultado de função", "altera(um())"],
    ["constante", "altera(K)"],
    ["literal em código que nunca executa", "se (falso) { altera(3) }"],
    ["literal dentro de outra expressão", "escreva(1 + dobra(3))"],
  ])("%s", (_nome, comandos) => {
    const fs = `const inteiro K = 3 funcao inteiro um() { retorne 1 } funcao inteiro dobra(inteiro &a) { retorne a * 2 } ${ALTERA}`;
    expect(erro(programa(fs, comandos))).toMatch(/espera uma referência/);
  });

  it("variável de outro tipo", () => {
    expect(erro(programa("funcao f(real &r) { r = 0.5 }", "inteiro x = 1 f(x)"))).toMatch(
      /espera uma variável do tipo real, mas 'x' é do tipo inteiro/
    );
  });

  it("vetor no lugar de um valor", () => {
    expect(erro(programa(ALTERA, "inteiro v[] = {1, 2} altera(v)"))).toMatch(/espera um valor, mas 'v' é um vetor/);
  });

  it("argumento faltando", () => {
    expect(erro(programa(ALTERA, "altera()"))).toMatch(/espera 1 parâmetro, mas recebeu 0/);
  });
});

// Saídas conferidas no núcleo oficial do Portugol Studio (verificacao/programas/sondas-7, *_ref_*)
describe("variável passada com & só dentro de um caso ou de uma matriz entre chaves", () => {
  const programa = (comandos: string) =>
    `programa\n{\nfuncao inteiro soma1(inteiro &x)\n{\nx = x + 1\nretorne x\n}\nfuncao inicio()\n{\ninteiro a = 1, b = 1, z = soma1(a)\n${comandos}\n}\n}`;

  it("é recusada, porque o Portugol Studio não percebe a chamada", () => {
    expect(erro(programa("inteiro m[1][1] = {{soma1(b)}}"))).toContain("'b'");
    expect(erro(programa('escolha (2) { caso soma1(b): escreva("s") }'))).toContain("'b'");
  });

  it("funciona se também for passada em outro lugar", () => {
    expect(saida(programa("inteiro m[1][1] = {{soma1(a)}}\nescreva(m[0][0], z)"))).toBe("32");
  });
});
