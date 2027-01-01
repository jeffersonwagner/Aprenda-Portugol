import type { PortugolType } from "./ast";
import { Real } from "./real";
import { RuntimeError, type PortugolArray, type PortugolValue } from "./values";

/** Tempo visto pelo programa: o app não para de verdade em `aguarde`, só soma a espera. */
export interface Clock {
  wait(milliseconds: number): void;
  elapsed(): number;
}

export interface LibraryParam {
  name: string;
  /** null aceita qualquer tipo. */
  type: PortugolType | null;
  dims: number;
  /** Não converte real para inteiro. */
  strict?: boolean;
}

export interface LibraryFunction {
  params: LibraryParam[];
  returnType: PortugolType;
  /** Recebe os valores já conferidos e convertidos para os tipos dos parâmetros. */
  run(args: PortugolValue[], clock: Clock): PortugolValue;
}

export interface Library {
  functions: Record<string, LibraryFunction>;
  constants: Record<string, { type: PortugolType; value: PortugolValue }>;
}

const param = (name: string, type: PortugolType | null, dims = 0): LibraryParam => ({ name, type, dims });

/** Função da Matematica: recebe e devolve real. */
const real = (names: string[], run: (...args: number[]) => number): LibraryFunction => ({
  params: names.map((name) => param(name, "real")),
  returnType: "real",
  run: (args) => new Real(run(...args.map((arg) => (arg as Real).value))),
});

/** Função da Texto. */
const text = <T extends PortugolValue[]>(
  params: LibraryParam[],
  returnType: PortugolType,
  run: (...args: T) => PortugolValue
): LibraryFunction => ({ params, returnType, run: (args) => run(...(args as T)) });

const cadeia = (name: string) => param(name, "cadeia");
const inteiro = (name: string) => param(name, "inteiro");

const LONG_MAX = 2 ** 63;

/** `sorteia` existe na Util e também como função da própria linguagem. */
export const SORTEIA: LibraryFunction = {
  params: [
    { ...inteiro("minimo"), strict: true },
    { ...inteiro("maximo"), strict: true },
  ],
  returnType: "inteiro",
  run: (args) => {
    const [min, max] = args as number[];
    if (min > max) throw new RuntimeError(`O valor mínimo (${min}) é maior do que o valor máximo (${max})`);
    if (min === max) throw new RuntimeError(`Os valores mínimo e máximo são iguais: ${min}`);
    const size = (((max + 1) | 0) - min) | 0;
    if (size <= 0) throw new RuntimeError(`O intervalo de ${min} a ${max} é grande demais para 'sorteia'`);
    return min + Math.floor(Math.random() * size);
  },
};

const length = (name: string, dims: number, run: (array: PortugolArray) => number): LibraryFunction => ({
  params: [param(name, null, dims)],
  returnType: "inteiro",
  run: ([array]) => run(array as PortugolArray),
});

const Util: Library = {
  constants: {},
  functions: {
    sorteia: SORTEIA,
    numero_elementos: length("vetor", 1, (vetor) => vetor.length),
    numero_linhas: length("matriz", 2, (matriz) => matriz.length),
    numero_colunas: length("matriz", 2, ([firstRow]) => {
      if (!firstRow) throw new RuntimeError("A matriz não tem nenhuma linha");
      return (firstRow as PortugolArray).length;
    }),
    aguarde: {
      params: [inteiro("intervalo")],
      returnType: "vazio",
      run: ([milliseconds], clock) => {
        if ((milliseconds as number) < 0) throw new RuntimeError("O tempo de 'aguarde' não pode ser negativo");
        clock.wait(milliseconds as number);
        return 0;
      },
    },
    tempo_decorrido: { params: [], returnType: "inteiro", run: (_args, clock) => clock.elapsed() | 0 },
    obter_diretorio_usuario: {
      params: [],
      returnType: "cadeia",
      run: () => {
        throw new RuntimeError("'obter_diretorio_usuario' só funciona no Portugol Studio: aqui não há pasta do usuário");
      },
    },
  },
};

const Matematica: Library = {
  constants: { PI: { type: "real", value: new Real(Math.PI) } },
  functions: {
    potencia: real(["base", "expoente"], (base, exponent) => base ** exponent),
    raiz: real(["radicando", "indice"], (radicand, index) => radicand ** (1 / index)),
    arredondar: {
      params: [param("numero", "real"), inteiro("casas")],
      returnType: "real",
      run: ([number, places]) => {
        let factor = 1;
        for (let i = 1; i <= (places as number) && Number.isFinite(factor); i++) factor *= 10;
        // O Java arredonda para um inteiro de 64 bits, que não tem NaN nem -0
        const rounded = Math.round((number as Real).value * factor) || 0;
        return new Real(Math.min(LONG_MAX, Math.max(-LONG_MAX, rounded)) / factor);
      },
    },
    logaritmo: real(["numero", "base"], (number, base) => Math.log(number) / Math.log(base)),
    seno: real(["angulo"], Math.sin),
    cosseno: real(["angulo"], Math.cos),
    tangente: real(["angulo"], Math.tan),
    valor_absoluto: real(["numero"], Math.abs),
    maior_numero: real(["numeroA", "numeroB"], Math.max),
    menor_numero: real(["numeroA", "numeroB"], Math.min),
  },
};

const Texto: Library = {
  constants: {},
  functions: {
    numero_caracteres: text([cadeia("cadeia")], "inteiro", (value: string) => value.length),
    caixa_alta: text([cadeia("cad")], "cadeia", (value: string) => value.toUpperCase()),
    caixa_baixa: text([cadeia("cad")], "cadeia", (value: string) => value.toLowerCase()),
    substituir: text(
      [cadeia("cad"), cadeia("texto_pesquisa"), cadeia("texto_substituto")],
      "cadeia",
      // Com uma função, um $ no texto substituto não tem significado especial
      (value: string, search: string, replacement: string) => value.replaceAll(search, () => replacement)
    ),
    preencher_a_esquerda: text(
      [param("car", "caracter"), inteiro("tamanho"), cadeia("cad")],
      "cadeia",
      (char: string, size: number, value: string) => value.padStart(size, char)
    ),
    obter_caracter: text([cadeia("cad"), inteiro("indice")], "caracter", (value: string, index: number) => {
      if (index < 0) throw new RuntimeError(`O índice do caracter (${index}) é menor que 0`);
      if (index >= value.length) {
        throw new RuntimeError(
          `O índice do caracter (${index}) passa do último, que é ${value.length - 1}: a cadeia tem tamanho ${value.length}`
        );
      }
      return value[index];
    }),
    posicao_texto: text(
      [cadeia("texto"), cadeia("cadeia"), inteiro("posicao_inicial")],
      "inteiro",
      (search: string, value: string, start: number) => value.indexOf(search, start)
    ),
    extrair_subtexto: text(
      [cadeia("cadeia"), inteiro("posicao_inicial"), inteiro("posicao_final")],
      "cadeia",
      (value: string, start: number, end: number) => {
        if (start < 0 || end > value.length || start > end) {
          throw new RuntimeError("Posição inicial ou final inválida: ela deve estar entre 0 e o tamanho da cadeia");
        }
        return value.slice(start, end);
      }
    ),
  },
};

/** Bibliotecas do Portugol Studio; null para as que o app ainda não tem. */
export const LIBRARIES = new Map<string, Library | null>([
  ["Util", Util],
  ["Matematica", Matematica],
  ["Texto", Texto],
  ...["Arquivos", "Calendario", "Graficos", "Internet", "Mouse", "Objetos", "ServicosWeb", "Sons", "Teclado", "Tipos"].map(
    (name): [string, null] => [name, null]
  ),
]);
