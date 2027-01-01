import type { PortugolType } from "./ast";
import { Real } from "./real";
import { convert, display, RuntimeError, type PortugolArray, type PortugolValue } from "./values";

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

/** Função da Texto ou da Tipos. */
const fn = <T extends PortugolValue[]>(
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
    numero_caracteres: fn([cadeia("cadeia")], "inteiro", (value: string) => value.length),
    caixa_alta: fn([cadeia("cad")], "cadeia", (value: string) => value.toUpperCase()),
    caixa_baixa: fn([cadeia("cad")], "cadeia", (value: string) => value.toLowerCase()),
    substituir: fn(
      [cadeia("cad"), cadeia("texto_pesquisa"), cadeia("texto_substituto")],
      "cadeia",
      // Com uma função, um $ no texto substituto não tem significado especial
      (value: string, search: string, replacement: string) => value.replaceAll(search, () => replacement)
    ),
    preencher_a_esquerda: fn(
      [param("car", "caracter"), inteiro("tamanho"), cadeia("cad")],
      "cadeia",
      (char: string, size: number, value: string) => value.padStart(size, char)
    ),
    obter_caracter: fn([cadeia("cad"), inteiro("indice")], "caracter", (value: string, index: number) => {
      if (index < 0) throw new RuntimeError(`O índice do caracter (${index}) é menor que 0`);
      if (index >= value.length) {
        throw new RuntimeError(
          `O índice do caracter (${index}) passa do último, que é ${value.length - 1}: a cadeia tem tamanho ${value.length}`
        );
      }
      return value[index];
    }),
    posicao_texto: fn(
      [cadeia("texto"), cadeia("cadeia"), inteiro("posicao_inicial")],
      "inteiro",
      (search: string, value: string, start: number) => value.indexOf(search, start)
    ),
    extrair_subtexto: fn(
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

// Os padrões são os do Portugol Studio, com o que eles aceitam a mais: uma quebra de linha no fim
// e, no lógico, qualquer texto que comece com "verdadeiro" ou termine com "falso".
const LINE_END = "(?:\\r\\n|[\\n\\r\\u0085\\u2028\\u2029])?$";
const INTEGER_PATTERNS = new Map([
  [2, new RegExp(`^(0[bB])?[01]+${LINE_END}`)],
  [10, new RegExp(`^-?\\d+${LINE_END}`)],
  [16, new RegExp(`^(0[xX])?[0-9a-fA-F]+${LINE_END}`)],
]);
const REAL_PATTERN = new RegExp(`^-?\\d+\\.\\d+${LINE_END}`);
const LOGICAL_PATTERN = new RegExp(`^verdadeiro|falso${LINE_END}`);

/** O que o Double.parseDouble do Java aceita, menos a notação hexadecimal. */
// eslint-disable-next-line no-control-regex
const PARSEABLE_REAL = /^[\0- ]*([+-]?(?:NaN|Infinity|(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?))[fFdD]?[\0- ]*$/;

const DIGITS = new Map([
  [2, { valid: /^[+-]?[01]+$/, prefix: "0b" }],
  [10, { valid: /^[+-]?\d+$/, prefix: "" }],
  [16, { valid: /^[+-]?[0-9a-fA-F]+$/, prefix: "0x" }],
]);

/** O que `table` tem para a base; recusa as bases que o Portugol Studio não conhece. */
function forBase<T>(table: Map<number, T>, base: number): T {
  const found = table.get(base);
  if (found === undefined) throw new RuntimeError(`A base ${base} é inválida: use 2, 10 ou 16`);
  return found;
}

function parseInteger(original: string, base: number): number {
  const { valid, prefix } = forBase(DIGITS, base);
  const text = original.replace(prefix.toUpperCase(), "").replace(prefix, "");
  const digits = text.replace(/^[+-]/, "");
  const size = valid.test(text) ? BigInt(base === 10 ? digits : `${prefix}${digits}`) : null;
  const value = size !== null && text.startsWith("-") ? -size : size;
  // O Java lê um inteiro de 64 bits e fica com os 32 finais: um número grande demais dá a volta
  if (value === null || BigInt.asIntN(64, value) !== value) {
    throw new RuntimeError(`O valor '${original}' não é um número inteiro válido`);
  }
  return Number(BigInt.asIntN(32, value));
}

function integerToText(value: number, base: number): string {
  const size = forBase(new Map([[2, 32], [10, 0], [16, 8]]), base);
  return base === 10 ? String(value) : (value >>> 0).toString(base).toUpperCase().padStart(size, "0");
}

const logico = (name: string) => param(name, "logico");
const caracter = (name: string) => param(name, "caracter");

const Tipos: Library = {
  constants: {},
  functions: {
    cadeia_e_inteiro: fn([cadeia("cad"), inteiro("base")], "logico", (value: string, base: number) =>
      forBase(INTEGER_PATTERNS, base).test(value)
    ),
    cadeia_e_real: fn([cadeia("cad")], "logico", (value: string) => REAL_PATTERN.test(value)),
    cadeia_e_logico: fn([cadeia("cad")], "logico", (value: string) => LOGICAL_PATTERN.test(value)),
    cadeia_e_caracter: fn([cadeia("cad")], "logico", (value: string) => value.length === 1),
    cadeia_para_caracter: fn([cadeia("valor")], "caracter", (value: string) => {
      if (value.length !== 1) throw new RuntimeError(`O valor '${value}' não é um caracter válido`);
      return value;
    }),
    cadeia_para_inteiro: fn([cadeia("valor"), inteiro("base")], "inteiro", parseInteger),
    cadeia_para_real: fn([cadeia("valor")], "real", (value: string) => {
      const number = PARSEABLE_REAL.exec(value)?.[1];
      if (number === undefined) throw new RuntimeError(`O valor '${value}' não é um número real válido`);
      return new Real(Number(number));
    }),
    cadeia_para_logico: fn([cadeia("valor")], "logico", (value: string) => {
      if (value !== "verdadeiro" && value !== "falso") {
        throw new RuntimeError(`O valor '${value}' não é um valor lógico válido`);
      }
      return value === "verdadeiro";
    }),
    inteiro_e_caracter: fn([inteiro("int")], "logico", (value: number) => value >= 0 && value <= 9),
    inteiro_para_cadeia: fn([inteiro("valor"), inteiro("base")], "cadeia", integerToText),
    inteiro_para_caracter: fn([inteiro("valor")], "caracter", (value: number) => {
      if (value < 0 || value > 9) throw new RuntimeError(`O valor '${value}' não é um caracter válido`);
      return String(value);
    }),
    inteiro_para_logico: fn([inteiro("valor")], "logico", (value: number) => value > 0),
    inteiro_para_real: fn([inteiro("valor")], "real", (value: number) => new Real(value)),
    caracter_e_inteiro: fn([caracter("car")], "logico", (value: string) => /^\d$/.test(value)),
    caracter_e_logico: fn([caracter("car")], "logico", (value: string) => /^[sn]$/i.test(value)),
    caracter_para_cadeia: fn([caracter("valor")], "cadeia", (value: string) => value),
    caracter_para_inteiro: fn([caracter("valor")], "inteiro", (value: string) => parseInteger(value, 10)),
    caracter_para_logico: fn([caracter("valor")], "logico", (value: string) => {
      if (!/^[sn]$/i.test(value)) throw new RuntimeError(`O valor '${value}' não é um valor lógico válido: use S ou N`);
      return value.toUpperCase() === "S";
    }),
    logico_para_cadeia: fn([logico("valor")], "cadeia", (value: boolean) => display(value)),
    logico_para_inteiro: fn([logico("valor")], "inteiro", (value: boolean) => (value ? 1 : 0)),
    logico_para_caracter: fn([logico("valor")], "caracter", (value: boolean) => (value ? "S" : "N")),
    real_para_cadeia: fn([param("valor", "real")], "cadeia", (value: Real) => display(value)),
    real_para_inteiro: fn([param("valor", "real")], "inteiro", (value: Real) => convert(value, "inteiro")),
  },
};

/** Bibliotecas do Portugol Studio; null para as que o app ainda não tem. */
export const LIBRARIES = new Map<string, Library | null>([
  ["Util", Util],
  ["Matematica", Matematica],
  ["Texto", Texto],
  ["Tipos", Tipos],
  ...["Arquivos", "Calendario", "Graficos", "Internet", "Mouse", "Objetos", "ServicosWeb", "Sons", "Teclado"].map(
    (name): [string, null] => [name, null]
  ),
]);
