import { INT_MAX, INT_MIN, type PortugolType } from "./ast";
import { Real } from "./real";

export class RuntimeError extends Error {}

/**
 * `inteiro` é um number comum e `real` é sempre uma instância de Real. null é o elemento de um vetor
 * de cadeias que ainda não recebeu valor: aparece vazio na tela, mas não é igual a "".
 */
export type PortugolValue = number | Real | string | boolean | null | PortugolArray;
export type PortugolArray = PortugolValue[];

/** Valor de quem é criado sem inicialização, como os elementos de um vetor. */
export function defaultValue(type: PortugolType): PortugolValue {
  switch (type) {
    case "inteiro":
      return 0;
    case "real":
      return new Real(0);
    case "logico":
      return false;
    case "caracter":
      return "\0";
    default:
      return null;
  }
}

/** Conversão implícita entre inteiro e real ao guardar um valor num tipo declarado. */
export function convert(value: PortugolValue, type: PortugolType | null): PortugolValue {
  if (type === "real" && typeof value === "number") return new Real(value);
  if (type === "inteiro" && value instanceof Real) {
    if (Number.isNaN(value.value)) return 0;
    return Math.min(INT_MAX, Math.max(INT_MIN, Math.trunc(value.value))) + 0;
  }
  return value;
}

/** Código de um caracter ou parte inteira de um real. */
export function toInteger(value: PortugolValue): PortugolValue {
  return typeof value === "string" ? value.charCodeAt(0) : convert(value, "inteiro");
}

/** Como `escreva` mostra um valor. */
export function display(value: PortugolValue): string {
  if (value === null) return "";
  if (typeof value === "boolean") return value ? "verdadeiro" : "falso";
  return String(value);
}

export function toNumber(value: PortugolValue): number {
  if (typeof value === "number") return value;
  if (value instanceof Real) return value.value;
  throw new RuntimeError(`Valor '${display(value)}' não é um número`);
}

export function applyUnary(op: "-" | "nao" | "~", value: PortugolValue): PortugolValue {
  if (op === "nao") return !value;
  if (op === "~") return ~toNumber(value);
  return value instanceof Real ? new Real(-value.value) : -toNumber(value) | 0;
}

/** Operações cujos dois lados são sempre calculados; `e` e `ou` ficam com quem avalia a expressão. */
export function applyBinary(op: string, left: PortugolValue, right: PortugolValue): PortugolValue {
  switch (op) {
    case "+":
      if (isText(left) || isText(right)) return joinedText(left) + joinedText(right);
      return arithmetic(left, right, (a, b) => a + b);
    case "-":
      return arithmetic(left, right, (a, b) => a - b);
    case "*":
      // Math.imul: o produto de dois inteiros pode não caber com exatidão num number
      if (typeof left === "number" && typeof right === "number") return Math.imul(left, right);
      return arithmetic(left, right, (a, b) => a * b);
    case "/":
      if (left instanceof Real || right instanceof Real) return arithmetic(left, right, (a, b) => a / b);
      if (right === 0) throw new RuntimeError("Divisão por zero");
      return arithmetic(left, right, (a, b) => a / b);
    case "%":
      if (toNumber(right) === 0) throw new RuntimeError("Divisão por zero (módulo)");
      return arithmetic(left, right, (a, b) => a % b);
    case "&":
      return toNumber(left) & toNumber(right);
    case "|":
      return toNumber(left) | toNumber(right);
    case "^":
      return toNumber(left) ^ toNumber(right);
    case "<<":
      return toNumber(left) << toNumber(right);
    case ">>":
      return toNumber(left) >> toNumber(right);
    case "==":
      return equals(left, right);
    case "!=":
      return !equals(left, right);
    case "<":
      return toNumber(left) < toNumber(right);
    case "<=":
      return toNumber(left) <= toNumber(right);
    case ">":
      return toNumber(left) > toNumber(right);
    case ">=":
      return toNumber(left) >= toNumber(right);
    default:
      throw new RuntimeError(`Operador desconhecido '${op}'`);
  }
}

/** O resultado só é inteiro quando os dois operandos são inteiros; `| 0` o mantém em 32 bits, dando a volta. */
function arithmetic(left: PortugolValue, right: PortugolValue, op: (a: number, b: number) => number): PortugolValue {
  const result = op(toNumber(left), toNumber(right));
  return typeof left === "number" && typeof right === "number" ? result | 0 : new Real(result);
}

export function equals(left: PortugolValue, right: PortugolValue): boolean {
  if (left instanceof Real || right instanceof Real) return toNumber(left) === toNumber(right);
  return left === right;
}

function isText(value: PortugolValue): boolean {
  return typeof value === "string" || value === null;
}

/** Dentro de uma concatenação, o Portugol Studio mostra logico e cadeia sem valor como o Java faz. */
function joinedText(value: PortugolValue): string {
  return value === null || typeof value === "boolean" ? String(value) : display(value);
}
