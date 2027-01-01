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
  shared?: boolean;
}

export interface FuncDecl {
  name: string;
  returnType: PortugolType | null;
  params: Param[];
  body: Block;
  line: number;
}

/** `inclua biblioteca Nome --> apelido` */
export interface Include {
  library: string;
  alias: string | null;
  line: number;
}

export interface Program {
  includes: Include[];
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
  /**
   * Variável passada por & em algum lugar. O Portugol Studio guarda uma só para o programa inteiro, e não
   * uma por chamada da função; o verificador preenche. Em Param também.
   */
  shared?: boolean;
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
  /** Em Var e Call, `library` é o nome ou apelido de uma biblioteca; o verificador troca pelo nome. */
  | { kind: "Var"; name: string; indices: Expr[]; library?: string }
  | { kind: "Unary"; op: "-" | "nao" | "~"; expr: Expr }
  | {
      kind: "Binary";
      op: string;
      left: Expr;
      right: Expr;
      /** Estava entre parênteses no código. */
      parens?: boolean;
      /** Como a expressão é de fato calculada; o verificador preenche (ver grouping.ts). */
      exec?: Expr;
    }
  /** Atribuição no meio de uma expressão, como em v[i++] ou f(x = 2). Vale o novo valor. */
  | { kind: "AssignExpr"; target: LValue; value: Expr }
  /** Conversão feita no meio de uma conta: um caracter vira seu código e um real perde as casas decimais. */
  | { kind: "ToInteger"; expr: Expr }
  | { kind: "Call"; name: string; args: Expr[]; library?: string };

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
