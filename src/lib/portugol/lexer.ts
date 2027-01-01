import { INT_MAX } from "./ast";

export type TokenType = "number" | "string" | "char" | "ident" | "punct" | "eof";

export interface Token {
  type: TokenType;
  value: string;
  /** true when a numeric literal contains a decimal point (real vs inteiro) */
  isReal?: boolean;
  line: number;
}

export class LexError extends Error {}

/** Sequências aceitas numa cadeia. O Portugol Studio aceita \f, mas não o converte. */
const ESCAPES: Record<string, string> = { n: "\n", t: "\t", r: "\r", b: "\b", f: "\\f", '"': '"', "\\": "\\" };

const PUNCT_2 = ["==", "!=", "<=", ">=", "<<", ">>", "++", "--", "->", "+=", "-=", "*=", "/="];
const PUNCT_1 = "+-*/%=<>(){}[],;:&|^~.".split("");

export function tokenize(source: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  let line = 1;
  const n = source.length;

  function peekChar(offset = 0): string {
    return source[i + offset] ?? "";
  }

  while (i < n) {
    const c = source[i];

    if (c === "\n") {
      line++;
      i++;
      continue;
    }
    if (c === " " || c === "\t" || c === "\r") {
      i++;
      continue;
    }

    // comments
    if (c === "/" && peekChar(1) === "/") {
      while (i < n && source[i] !== "\n") i++;
      continue;
    }
    if (c === "/" && peekChar(1) === "*") {
      i += 2;
      while (i < n && !(source[i] === "*" && peekChar(1) === "/")) {
        if (source[i] === "\n") line++;
        i++;
      }
      i += 2;
      continue;
    }

    // strings
    if (c === '"') {
      let value = "";
      i++;
      while (i < n && source[i] !== '"') {
        if (source[i] === "\\") {
          const escaped = ESCAPES[peekChar(1)];
          if (escaped === undefined) {
            throw new LexError(
              `'\\${peekChar(1)}' não é válido: para mostrar uma barra invertida, escreva \\\\ (linha ${line})`
            );
          }
          value += escaped;
          i += 2;
        } else if (source[i] === "\n") {
          throw new LexError(`A cadeia precisa terminar na mesma linha; use \\n para pular linha (linha ${line})`);
        } else {
          value += source[i];
          i++;
        }
      }
      if (i >= n) throw new LexError(`String não fechada (linha ${line})`);
      i++; // closing quote
      tokens.push({ type: "string", value, line });
      continue;
    }

    // char literals
    if (c === "'") {
      let value = "";
      i++;
      if (source[i] === "\\") {
        value = "\\"; // no Portugol Studio, '\n' e '\'' também viram só a barra
        i += 2;
      } else {
        value = source[i] ?? "";
        i++;
      }
      if (source[i] !== "'") {
        throw new LexError(`Literal de caracter não fechado (linha ${line})`);
      }
      i++;
      tokens.push({ type: "char", value, line });
      continue;
    }

    // números em hexadecimal: 0xFF, com até 6 dígitos
    const hex = /^0[xX]([0-9A-Fa-f]+)/.exec(source.slice(i, i + 9));
    if (hex) {
      if (hex[1].length > 6) {
        throw new LexError(`Um número em hexadecimal tem no máximo 6 dígitos depois de 0x (linha ${line})`);
      }
      i += hex[0].length;
      tokens.push({ type: "number", value: hex[0], isReal: false, line });
      continue;
    }

    // numbers: 5, 2.5, 5. e .5
    if (/[0-9]/.test(c) || (c === "." && /[0-9]/.test(peekChar(1)))) {
      const start = i;
      let isReal = false;
      while (i < n && /[0-9]/.test(source[i])) i++;
      if (source[i] === ".") {
        isReal = true;
        i++;
        while (i < n && /[0-9]/.test(source[i])) i++;
      }
      const value = source.slice(start, i);
      if (!isReal && Number(value) > INT_MAX) {
        throw new LexError(
          `O número ${value} não cabe num inteiro de 32 bits, que vai até ${INT_MAX} (linha ${line})`
        );
      }
      tokens.push({ type: "number", value, isReal, line });
      continue;
    }

    // identifiers / keywords
    if (/[A-Za-z_À-ÿ]/.test(c)) {
      const start = i;
      while (i < n && /[A-Za-z0-9_À-ÿ]/.test(source[i])) i++;
      const value = source.slice(start, i);
      if (/[À-ÿ]/.test(value)) {
        throw new LexError(`'${value}' tem acento ou cedilha, que não podem ser usados em nomes (linha ${line})`);
      }
      tokens.push({ type: "ident", value, line });
      continue;
    }

    // multi-char punctuation
    // O Portugol Studio lê `-->` sempre como a seta de inclua, mesmo em x-->0
    if (source.startsWith("-->", i)) {
      tokens.push({ type: "punct", value: "-->", line });
      i += 3;
      continue;
    }
    const two = source.slice(i, i + 2);
    if (PUNCT_2.includes(two)) {
      tokens.push({ type: "punct", value: two, line });
      i += 2;
      continue;
    }

    if (PUNCT_1.includes(c)) {
      tokens.push({ type: "punct", value: c, line });
      i++;
      continue;
    }

    throw new LexError(`Caractere inesperado '${c}' (linha ${line})`);
  }

  tokens.push({ type: "eof", value: "", line });
  return tokens;
}
