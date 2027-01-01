export type PortugolType =
  | "inteiro"
  | "real"
  | "cadeia"
  | "caracter"
  | "logico"
  | "vazio";

export interface Param {
  type: PortugolType;
  byRef: boolean;
  dims: number; // 0 = scalar, 1 = vetor, 2 = matriz
  name: string;
}

export interface FuncDecl {
  name: string;
  returnType: PortugolType | null;
  params: Param[];
  body: Block;
  line: number;
}

export interface Program {
  /** Variáveis e constantes declaradas fora das funções, na ordem do código. */
  globals: VarDecl[];
  functions: FuncDecl[];
}

export type Block = Stmt[];

export interface VarDeclEntry {
  name: string;
  /** Tamanho de cada dimensão, [] para escalar; null quando inferido da inicialização. */
  dims: (Expr | null)[];
  init: Expr | null;
  /** Inicialização com chaves de vetor ou matriz. */
  arrayInit: ArrayInit | null;
  line: number;
}

export interface VarDecl {
  kind: "VarDecl";
  varType: PortugolType;
  isConst: boolean;
  decls: VarDeclEntry[];
}

export type ArrayInit =
  | { kind: "Vetor"; items: Expr[] } // {1, 2}
  | { kind: "Matriz"; rows: Expr[][] }; // {{1, 2}, {3, 4}}

export type Stmt = StmtKind & { line: number };

export type StmtKind =
  | VarDecl
  | { kind: "Assign"; target: LValue; value: Expr }
  | { kind: "If"; cond: Expr; then: Block; else: Block | null }
  | { kind: "While"; cond: Expr; body: Block }
  | { kind: "DoWhile"; body: Block; cond: Expr }
  | { kind: "For"; init: Stmt | null; cond: Expr | null; step: Stmt | null; body: Block }
  | { kind: "Switch"; expr: Expr; cases: { value: Expr | null; body: Block }[] }
  | { kind: "Break" }
  | { kind: "Return"; value: Expr | null }
  | { kind: "ExprStmt"; expr: Expr }
  | { kind: "Escreva"; args: Expr[] }
  | { kind: "Limpa" }
  | { kind: "Leia"; targets: LValue[] };

export interface LValue {
  name: string;
  indices: Expr[];
  line: number;
}

export type Expr =
  | { kind: "NumberLit"; value: number; isReal: boolean }
  | { kind: "StringLit"; value: string }
  | { kind: "CharLit"; value: string }
  | { kind: "BoolLit"; value: boolean }
  | { kind: "Var"; name: string; indices: Expr[] }
  | { kind: "Unary"; op: "-" | "nao"; expr: Expr }
  | {
      kind: "Binary";
      op: string;
      left: Expr;
      right: Expr;
      /** A mesma expressão agrupada como o Portugol Studio agrupa ao conferir os tipos, se for diferente. */
      typeTree?: Expr;
    }
  /** Atribuição no meio de uma expressão, como em v[i++] ou f(x = 2). Vale o novo valor. */
  | { kind: "AssignExpr"; target: LValue; value: Expr }
  | { kind: "Call"; name: string; args: Expr[] };

/** O tipo inteiro tem 32 bits, com sinal. */
export const INT_MAX = 2147483647;
export const INT_MIN = -2147483648;

/** Valor escrito direto no código, como 5, 2.5, "a" ou verdadeiro. */
export function isLiteral(expr: Expr): boolean {
  return ["NumberLit", "StringLit", "CharLit", "BoolLit"].includes(expr.kind);
}

/**
 * Quando algum caso não é um valor literal, o Portugol Studio troca o escolha por uma sequência de
 * condições: cada caso é testado em ordem, e a falta de `pare` não leva direto ao caso seguinte.
 */
export function testsCasesInOrder(cases: { value: Expr | null }[]): boolean {
  return cases.some(({ value }) => value !== null && !isLiteral(value));
}
