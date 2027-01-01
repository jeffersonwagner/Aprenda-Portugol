/** Ordem em que as operações são feitas: número maior, primeiro. */
export const PRECEDENCE: Record<string, number> = {
  "*": 10, "/": 10, "%": 10,
  "+": 9, "-": 9,
  "<<": 8, ">>": 8,
  "<": 7, "<=": 7, ">": 7, ">=": 7,
  "==": 6, "!=": 6,
  "&": 5,
  "^": 4,
  "|": 3,
  e: 2,
  ou: 1,
};

/**
 * Ordem em que o Portugol Studio agrupa a expressão para conferir os tipos. Cada operador tem a sua,
 * então `a - 1 + "x"` é conferido como `a - (1 + "x")` e recusado, embora a conta siga a ordem comum.
 */
export const TYPE_PRECEDENCE: Record<string, number> = Object.fromEntries(
  ["|", "&", ">>", "<<", "^", "ou", "e", ">=", "<=", "<", ">", "!=", "==", "-", "+", "%", "/", "*"].map((op, i) => [op, i])
);

/** Operadores bit a bit: só funcionam entre inteiros. */
export const BITWISE = ["&", "|", "^", "<<", ">>"];

/** Agrupa `operands[0] ops[0] operands[1] ops[1] ...`, da esquerda para a direita em caso de empate. */
export function group<T>(
  operands: T[],
  ops: string[],
  precedence: Record<string, number>,
  join: (op: string, left: T, right: T) => T
): T {
  if (ops.length === 0) return operands[0];
  let last = 0;
  ops.forEach((op, i) => {
    if (precedence[op] <= precedence[ops[last]]) last = i;
  });
  const left = group(operands.slice(0, last + 1), ops.slice(0, last), precedence, join);
  const right = group(operands.slice(last + 1), ops.slice(last + 1), precedence, join);
  return join(ops[last], left, right);
}
