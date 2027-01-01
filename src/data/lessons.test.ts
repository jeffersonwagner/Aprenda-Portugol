import { describe, expect, it } from "vitest";
import { checkAnswer } from "../lib/exercise";
import { execute } from "../lib/portugol";
import { inicio } from "../lib/portugol/testUtils";
import type { CodeExercise, FillBlankExercise } from "../types";
import { getLessonsByUnit, lessons } from "./lessons";
import { units } from "./units";

// Uma solução correta por desafio de código. Se um desafio novo for criado sem
// solução aqui, o primeiro teste falha.
const solucoes: Record<string, string> = {
  "pp-3-1": inicio('escreva("Aprendendo Portugol!")'),
  "es-3-1": inicio('cadeia nome\nleia(nome)\nescreva("Olá, ", nome)'),
  "dec-3-1": inicio(
    'inteiro idade\nleia(idade)\nse (idade >= 18)\n{\nescreva("Maior de idade")\n}\nsenao\n{\nescreva("Menor de idade")\n}'
  ),
  "rep-3-1": inicio('para (inteiro i = 1; i <= 5; i++)\n{\nescreva(i, " ")\n}'),
  "vet-3-1": inicio(
    "inteiro numeros[3]\ninteiro soma = 0\nnumeros[0] = 10\nnumeros[1] = 20\nnumeros[2] = 30\npara (inteiro i = 0; i < 3; i++)\n{\nsoma = soma + numeros[i]\n}\nescreva(soma)"
  ),
  "fun-3-1":
    "programa\n{\nfuncao inteiro dobro(inteiro x)\n{\nretorne x * 2\n}\nfuncao inicio()\n{\nescreva(dobro(21))\n}\n}",
  "ar-3-1": inicio("inteiro a, b\nleia(a)\nleia(b)\nescreva(a % b)"),
  "esc-2-1": inicio(
    'inteiro posicao\nleia(posicao)\nescolha (posicao)\n{\ncaso 1: escreva("Ouro") pare\ncaso 2: escreva("Prata") pare\ncaso 3: escreva("Bronze") pare\n}'
  ),
  "mat-3-1": inicio(
    "inteiro m[2][2]\nm[0][0] = 1\nm[0][1] = 2\nm[1][0] = 3\nm[1][1] = 4\nescreva(m[0][0] + m[1][1])"
  ),
  "txt-4-1":
    "programa\n{\ninclua biblioteca Texto --> tx\nfuncao inicio()\n{\ncadeia palavra\nleia(palavra)\npara (inteiro i = tx.numero_caracteres(palavra) - 1; i >= 0; i--)\n{\nescreva(tx.obter_caracter(palavra, i))\n}\n}\n}",
  "rec-4-1":
    "programa\n{\nfuncao inteiro somaDigitos(inteiro n)\n{\nse (n < 10)\n{\nretorne n\n}\nretorne n % 10 + somaDigitos(n / 10)\n}\nfuncao inicio()\n{\ninteiro numero\nleia(numero)\nescreva(somaDigitos(numero))\n}\n}",
};

const desafios = lessons
  .flatMap((l) => l.exercises)
  .filter((e): e is CodeExercise => e.type === "code");

describe("desafios de código das lições", () => {
  it("todo desafio tem uma solução testada", () => {
    expect(desafios.map((d) => d.id).sort()).toEqual(Object.keys(solucoes).sort());
  });

  it.each(desafios)("$id aceita a solução correta", (desafio) => {
    expect(checkAnswer(desafio, solucoes[desafio.id])).toBe(true);
  });

  it.each(desafios)("$id recusa o código inicial sem alterações", (desafio) => {
    expect(checkAnswer(desafio, desafio.starterCode)).toBe(false);
  });
});

it("toda lição pertence a uma unidade, e toda unidade termina com um desafio", () => {
  expect([...new Set(lessons.map((l) => l.unitId))]).toEqual(units.map((u) => u.id));
  for (const unit of units) {
    expect(getLessonsByUnit(unit.id).at(-1)?.exercises.at(-1)?.type).toBe("code");
  }
});

it("nenhum id se repete", () => {
  const ids = lessons.flatMap((l) => [l.id, ...l.exercises.map((e) => e.id)]);
  expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
});

it("nenhum enunciado tem código emendado: ele fica no campo code", () => {
  const exercicios = lessons.flatMap((l) => l.exercises);
  expect(exercicios.filter((e) => e.prompt.includes("\n")).map((e) => e.id)).toEqual([]);
});

it("nas unidades sem biblioteca, a resposta certa também é a saída do programa", () => {
  const perguntas = lessons
    .filter((l) => l.unitId !== "textos")
    .flatMap((l) => l.exercises)
    .filter((e) => e.type === "multiple-choice" && e.code && e.prompt.startsWith("Qual é a saída"));
  expect(perguntas).toHaveLength(13);
  for (const e of perguntas) {
    if (e.type !== "multiple-choice") continue;
    const { output, error } = execute(e.code!.includes("funcao inicio") ? `programa {\n${e.code}\n}` : inicio(e.code!));
    expect(error, e.id).toBeNull();
    expect(output.trim(), e.id).toBe(e.options[e.correctIndex]);
  }
});

describe("unidade de textos", () => {
  const exercicios = getLessonsByUnit("textos").flatMap((l) => l.exercises);

  /** Executa um trecho com a biblioteca Texto incluída; null se der erro. */
  function roda(trecho: string, entradas: string[] = []): string | null {
    const programa = trecho.startsWith("programa")
      ? trecho
      : `programa {\ninclua biblioteca Texto --> tx\nfuncao inicio() {\n${trecho}\n}\n}`;
    const { output, error } = execute(programa, entradas);
    return error === null ? output : null;
  }

  it("nas perguntas com código, a resposta certa é a saída do programa", () => {
    const perguntas = exercicios.filter((e) => e.type === "multiple-choice" && e.code && e.prompt.includes("saída"));
    expect(perguntas.map((e) => e.id)).toEqual(["txt-1-4", "txt-1-5", "txt-2-1", "txt-3-1", "txt-3-3"]);
    for (const e of perguntas) {
      if (e.type === "multiple-choice") expect(e.options[e.correctIndex], e.id).toBe(roda(e.code!));
    }
  });

  // Entradas e saídas esperadas de cada lacuna preenchida
  const lacunas: Record<string, { casos: [string[], string][] }> = {
    "txt-1-3": { casos: [[[], "3"]] },
    "txt-2-3": { casos: [[[], "s-o-l-"]] },
    "txt-3-4": { casos: [[[], "10-05-2027"]] },
    "txt-3-5": { casos: [[["Sim"], "Confirmado"], [["SIM"], "Confirmado"], [["não"], ""]] },
  };

  it("em cada lacuna, só a opção certa faz o que o enunciado pede", () => {
    const comLacuna = exercicios.filter((e): e is FillBlankExercise => e.type === "fill-blank");
    expect(comLacuna.map((e) => e.id)).toEqual(Object.keys(lacunas));
    for (const e of comLacuna) {
      const funcionam = e.options.filter((opcao) =>
        lacunas[e.id].casos.every(([entradas, saida]) => roda(e.code.replace("___", opcao), entradas) === saida)
      );
      expect(funcionam, e.id).toEqual([e.correctAnswer]);
    }
  });

  const blocos: Record<string, [string, string]> = {
    "txt-1-2": ["", "3"],
    "txt-2-4": ['cadeia palavra = "banana"\n', "3"],
  };

  it("os blocos em ordem formam um programa que funciona", () => {
    const comBlocos = exercicios.filter((e) => e.type === "order-blocks");
    expect(comBlocos.map((e) => e.id)).toEqual(Object.keys(blocos));
    for (const e of comBlocos) {
      const [antes, saida] = blocos[e.id];
      if (e.type === "order-blocks") expect(roda(antes + e.blocks.join("\n")), e.id).toBe(saida);
    }
  });

  it("outras afirmações das lições", () => {
    expect(roda('escreva(tx.obter_caracter("sol", 3))')).toBeNull();
    expect(roda('escreva(tx.obter_caracter("portugol", 7))')).toBe("l");
    expect(roda('escreva(tx.posicao_texto("z", "banana", 0))')).toBe("-1");
  });
});

describe("unidade de recursão", () => {
  const exercicios = getLessonsByUnit("recursao").flatMap((l) => l.exercises);

  /** Executa a função com uma chamada em inicio; null se der erro. */
  function roda(funcao: string, chamada: string): string | null {
    const { output, error } = execute(`programa {\n${funcao}\nfuncao inicio() {\n${chamada}\n}\n}`);
    return error === null ? output.trim() : null;
  }

  const lacunas: Record<string, [string, string]> = {
    "rec-1-5": ["subir(1)", "1 2 3 4 5"],
    "rec-2-3": ["escreva(soma(5))", "15"],
    "rec-3-3": ["escreva(fib(6))", "8"],
  };

  it("em cada lacuna, só a opção certa faz o que o enunciado pede", () => {
    const comLacuna = exercicios.filter((e): e is FillBlankExercise => e.type === "fill-blank");
    expect(comLacuna.map((e) => e.id)).toEqual(Object.keys(lacunas));
    for (const e of comLacuna) {
      const [chamada, saida] = lacunas[e.id];
      const funcionam = e.options.filter((opcao) => roda(e.code.replace("___", opcao), chamada) === saida);
      expect(funcionam, e.id).toEqual([e.correctAnswer]);
    }
  });

  const blocos: Record<string, [string, string]> = {
    "rec-2-1": ["escreva(fatorial(4))", "24"],
    "rec-3-2": ["eco(3)", "3 2 1 1 2 3"],
  };

  it("os blocos em ordem formam uma função que funciona", () => {
    const comBlocos = exercicios.filter((e) => e.type === "order-blocks");
    expect(comBlocos.map((e) => e.id)).toEqual(Object.keys(blocos));
    for (const e of comBlocos) {
      const [chamada, saida] = blocos[e.id];
      if (e.type === "order-blocks") expect(roda(e.blocks.join("\n"), chamada), e.id).toBe(saida);
    }
  });

  it("outras afirmações das lições", () => {
    const codigo = (id: string) => exercicios.find((e) => e.id === id)?.code ?? "";
    // Sem caso base, o programa para com erro
    expect(execute(`programa {\n${codigo("rec-1-3")}\n}`).error).toContain("condição de parada");
    expect(roda(codigo("rec-2-4"), 'escreva(potencia2(0), " ", potencia2(5))')).toBe("1 32");
    // fatorial(3) faz três chamadas, contando a primeira
    const contando = `inteiro total = 0\n${codigo("rec-2-5")}`.replace("{", "{\ntotal++");
    expect(roda(contando, 'inteiro f = fatorial(3)\nescreva(f, " ", total)')).toBe("6 3");
  });
});
