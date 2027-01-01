import { tokenize, type Token } from "./lexer";
import { isLiteral } from "./ast";
import type {
  ArrayInit,
  Block,
  Expr,
  FuncDecl,
  LValue,
  Param,
  PortugolType,
  Program,
  Stmt,
  StmtKind,
  VarDecl,
  VarDeclEntry,
} from "./ast";

export class ParseError extends Error {}

const TYPE_KEYWORDS = new Set<PortugolType>([
  "inteiro",
  "real",
  "cadeia",
  "caracter",
  "logico",
  "vazio",
]);

/** Palavras que iniciam ou delimitam comandos e, portanto, nunca iniciam uma expressão. */
const STATEMENT_KEYWORDS = new Set<string>([
  ...TYPE_KEYWORDS,
  "const",
  "se",
  "senao",
  "enquanto",
  "faca",
  "para",
  "escolha",
  "caso",
  "pare",
  "retorne",
]);

/** Palavras da linguagem, que não podem ser usadas como nome. */
const RESERVED = new Set<string>([
  ...STATEMENT_KEYWORDS,
  "programa",
  "funcao",
  "inclua",
  "biblioteca",
  "contrario",
  "nao",
  "e",
  "ou",
  "verdadeiro",
  "falso",
]);

/** Ordem em que as operações são feitas: número maior, primeiro. */
const PRECEDENCE: Record<string, number> = {
  "*": 6, "/": 6, "%": 6,
  "+": 5, "-": 5,
  "<": 4, "<=": 4, ">": 4, ">=": 4,
  "==": 3, "!=": 3,
  e: 2,
  ou: 1,
};

/**
 * Ordem em que o Portugol Studio agrupa a expressão para conferir os tipos. Cada operador tem a sua,
 * então `a - 1 + "x"` é conferido como `a - (1 + "x")` e recusado, embora a conta siga a ordem comum.
 */
const TYPE_PRECEDENCE: Record<string, number> = Object.fromEntries(
  ["ou", "e", ">=", "<=", "<", ">", "!=", "==", "-", "+", "%", "/", "*"].map((op, i) => [op, i])
);

/** Agrupa `operands[0] ops[0] operands[1] ops[1] ...`, da esquerda para a direita em caso de empate. */
function group(operands: Expr[], ops: string[], precedence: Record<string, number>): Expr {
  if (ops.length === 0) return operands[0];
  let last = 0;
  ops.forEach((op, i) => {
    if (precedence[op] <= precedence[ops[last]]) last = i;
  });
  return {
    kind: "Binary",
    op: ops[last],
    left: group(operands.slice(0, last + 1), ops.slice(0, last), precedence),
    right: group(operands.slice(last + 1), ops.slice(last + 1), precedence),
  };
}

function sameGrouping(a: Expr, b: Expr): boolean {
  if (a === b) return true;
  if (a.kind !== "Binary" || b.kind !== "Binary" || a.op !== b.op) return false;
  return sameGrouping(a.left, b.left) && sameGrouping(a.right, b.right);
}

export function parse(source: string): Program {
  const tokens = tokenize(source);
  return new Parser(tokens).parseProgram();
}

/** Constantes simples só aceitam um valor literal (com ou sem sinal), como no Portugol Studio. */
function checkConstInit(name: string, init: Expr | null, line: number) {
  if (init === null) {
    throw new ParseError(`A constante '${name}' deve ser inicializada na declaração (linha ${line})`);
  }
  const value = init.kind === "Unary" && init.op === "-" ? init.expr : init;
  if (!isLiteral(value)) {
    throw new ParseError(
      `A constante '${name}' deve ser inicializada com um valor ao invés de uma expressão (linha ${line})`
    );
  }
}

function readOf({ name, indices }: LValue): Expr {
  return { kind: "Var", name, indices };
}

/** Novo valor de `target` depois de `++` ou `--`. */
function stepOf(target: LValue, op: string): Expr {
  return {
    kind: "Binary",
    op: op[0],
    left: readOf(target),
    right: { kind: "NumberLit", value: 1, isReal: false },
  };
}

class Parser {
  private pos = 0;
  /** Quantos laços e escolhas envolvem o comando atual; `pare` exige pelo menos um. */
  private breakableDepth = 0;
  private tokens: Token[];
  constructor(tokens: Token[]) {
    this.tokens = tokens;
  }

  private peek(offset = 0): Token {
    return this.tokens[Math.min(this.pos + offset, this.tokens.length - 1)];
  }

  private at(value: string): boolean {
    const t = this.peek();
    return (t.type === "ident" || t.type === "punct") && t.value === value;
  }

  private advance(): Token {
    const t = this.tokens[this.pos];
    if (this.pos < this.tokens.length - 1) this.pos++;
    return t;
  }

  private expect(value: string): Token {
    if (!this.at(value)) {
      throw new ParseError(
        `Esperava '${value}' mas encontrei '${this.peek().value || "fim do código"}' (linha ${this.peek().line})`
      );
    }
    return this.advance();
  }

  private expectIdent(): string {
    const t = this.peek();
    if (t.type !== "ident") {
      throw new ParseError(
        `Esperava um identificador mas encontrei '${t.value}' (linha ${t.line})`
      );
    }
    if (RESERVED.has(t.value)) {
      throw new ParseError(`'${t.value}' é uma palavra da linguagem e não pode ser usada como nome (linha ${t.line})`);
    }
    this.advance();
    return t.value;
  }

  parseProgram(): Program {
    this.expect("programa");
    this.expect("{");
    while (this.at("inclua")) this.skipInclude();
    const globals: VarDecl[] = [];
    const functions: FuncDecl[] = [];
    while (!this.at("}")) {
      if (this.at("const") || this.isTypeKeyword()) globals.push(this.parseVarDecl());
      else functions.push(this.parseFuncDecl());
    }
    this.expect("}");
    return { globals, functions };
  }

  /** `inclua biblioteca Nome --> alias` (ignorado — sem suporte a bibliotecas) */
  private skipInclude() {
    this.expect("inclua");
    this.expect("biblioteca");
    this.expectIdent();
    if (this.at("--")) {
      this.advance();
      this.expect(">");
      this.expectIdent();
    }
  }

  private parseFuncDecl(): FuncDecl {
    const line = this.expect("funcao").line;
    let returnType: PortugolType | null = null;
    const cur = this.peek();
    if (
      cur.type === "ident" &&
      TYPE_KEYWORDS.has(cur.value as PortugolType) &&
      this.peek(1).type === "ident"
    ) {
      returnType = cur.value as PortugolType;
      this.advance();
    }
    const name = this.expectIdent();
    if (name === "limpa") {
      throw new ParseError(`A função 'limpa' é reservada para a linguagem (linha ${cur.line})`);
    }
    this.expect("(");
    const params: Param[] = [];
    if (!this.at(")")) {
      do {
        params.push(this.parseParam());
      } while (this.at(",") && this.advance());
    }
    this.expect(")");
    const body = this.parseBlock();
    return { name, returnType, params, body, line };
  }

  private parseParam(): Param {
    const typeTok = this.peek();
    if (typeTok.type !== "ident" || !TYPE_KEYWORDS.has(typeTok.value as PortugolType)) {
      throw new ParseError(`Tipo de parâmetro inválido (linha ${typeTok.line})`);
    }
    this.advance();
    let byRef = false;
    if (this.at("&")) {
      this.advance();
      byRef = true;
    }
    const name = this.expectIdent();
    let dims = 0;
    while (this.at("[")) {
      this.advance();
      this.expect("]");
      dims++;
    }
    return { type: typeTok.value as PortugolType, byRef, dims, name };
  }

  private parseBlock(): Block {
    this.expect("{");
    const stmts = this.parseStatementsUntil("}");
    this.expect("}");
    return stmts;
  }

  private parseStatementsUntil(...ends: string[]): Block {
    const stmts: Block = [];
    while (!ends.some((end) => this.at(end))) {
      if (stmts.at(-1)?.kind === "Break") {
        throw new ParseError(`O comando depois de 'pare' nunca será executado (linha ${this.peek().line})`);
      }
      stmts.push(this.parseStatement());
    }
    return stmts;
  }

  /** Corpo de uma estrutura de controle: bloco entre chaves ou um único comando. */
  private parseBody(): Block {
    return this.at("{") ? this.parseBlock() : [this.parseStatement()];
  }

  private parseLoopBody(): Block {
    this.breakableDepth++;
    const body = this.parseBody();
    this.breakableDepth--;
    return body;
  }

  private isTypeKeyword(): boolean {
    const t = this.peek();
    return t.type === "ident" && TYPE_KEYWORDS.has(t.value as PortugolType);
  }

  private parseStatement(): Stmt {
    const { line } = this.peek();
    return { ...this.parseStatementKind(), line };
  }

  private parseStatementKind(): StmtKind {
    if (this.at("const") || this.isTypeKeyword()) return this.parseVarDecl();
    if (this.at("se")) return this.parseIf();
    if (this.at("enquanto")) return this.parseWhile();
    if (this.at("faca")) return this.parseDoWhile();
    if (this.at("para")) return this.parseFor();
    if (this.at("escolha")) return this.parseSwitch();
    if (this.at("pare")) return this.parseBreak();
    if (this.at("retorne")) return this.parseReturn();
    if (this.at("escreva")) return this.parseEscreva();
    if (this.at("leia")) return this.parseLeia();
    if (this.at("limpa")) return this.parseLimpa();
    const t = this.peek();
    if (this.at("++") || this.at("--") || (t.type === "ident" && !RESERVED.has(t.value))) {
      return this.parseIdentStatement();
    }
    throw new ParseError(`Comando inesperado '${t.value}' (linha ${t.line})`);
  }

  private parseVarDecl(): VarDecl {
    let isConst = false;
    if (this.at("const")) {
      isConst = true;
      this.advance();
    }
    const varType = this.advance().value as PortugolType;
    if (varType === "vazio") {
      throw new ParseError(`Não existem variáveis do tipo 'vazio' (linha ${this.peek().line})`);
    }
    const decls: VarDeclEntry[] = [];
    do {
      const line = this.peek().line;
      const name = this.expectIdent();
      const dims: (Expr | null)[] = [];
      while (this.at("[")) {
        this.advance();
        dims.push(this.at("]") ? null : this.parseExpr());
        this.expect("]");
      }
      let init: Expr | null = null;
      let arrayInit: ArrayInit | null = null;
      if (this.at("=")) {
        this.advance();
        if (dims.length === 0) init = this.parseExpr();
        else arrayInit = this.parseArrayInit(dims.length);
      }
      if (isConst && !arrayInit) checkConstInit(name, init, line);
      decls.push({ name, dims, init, arrayInit, line });
    } while (this.at(",") && this.advance());
    return { kind: "VarDecl", varType, isConst, decls };
  }

  /** `{1, 2, 3}` para vetor ou `{{1, 2}, {3, 4}}` para matriz. */
  private parseArrayInit(dimCount: number): ArrayInit {
    if (dimCount === 1) return { kind: "Vetor", items: this.parseArrayItems() };
    if (dimCount > 2) {
      throw new ParseError(`Matrizes têm no máximo duas dimensões (linha ${this.peek().line})`);
    }
    this.expect("{");
    const rows: Expr[][] = [];
    do {
      rows.push(this.parseArrayItems());
    } while (this.at(",") && this.advance());
    this.expect("}");
    return { kind: "Matriz", rows };
  }

  private parseArrayItems(): Expr[] {
    this.expect("{");
    const items: Expr[] = [];
    if (!this.at("}")) {
      do {
        items.push(this.parseExpr());
      } while (this.at(",") && this.advance());
    }
    this.expect("}");
    return items;
  }

  private parseIf(): StmtKind {
    this.expect("se");
    this.expect("(");
    const cond = this.parseExpr();
    this.expect(")");
    const thenBlock = this.parseBody();
    let elseBlock: Block | null = null;
    if (this.at("senao")) {
      this.advance();
      elseBlock = this.parseBody();
    }
    return { kind: "If", cond, then: thenBlock, else: elseBlock };
  }

  private parseWhile(): StmtKind {
    this.expect("enquanto");
    this.expect("(");
    const cond = this.parseExpr();
    this.expect(")");
    const body = this.parseLoopBody();
    return { kind: "While", cond, body };
  }

  private parseDoWhile(): StmtKind {
    this.expect("faca");
    const body = this.parseLoopBody();
    this.expect("enquanto");
    this.expect("(");
    const cond = this.parseExpr();
    this.expect(")");
    return { kind: "DoWhile", body, cond };
  }

  private parseFor(): StmtKind {
    const { line } = this.expect("para");
    this.expect("(");
    const init = this.at(";") ? null : this.parseForInit();
    this.expect(";");
    if (this.at(";")) throw new ParseError(`O comando 'para' precisa de uma condição (linha ${line})`);
    const cond = this.parseExpr();
    this.expect(";");
    if (this.at(")")) throw new ParseError(`O comando 'para' precisa de um incremento, como i++ (linha ${line})`);
    const step = this.parseForStep();
    this.expect(")");
    const body = this.parseLoopBody();
    return { kind: "For", init, cond, step, body };
  }

  /** Declaração, atribuição ou só o nome de uma variável que já tem valor. */
  private parseForInit(): Stmt | null {
    const { line } = this.peek();
    if (!this.isTypeKeyword()) {
      if (this.peek(1).value === ";") {
        // O nome sozinho não faz nada, mas precisa existir e ter valor
        return { kind: "ExprStmt", expr: { kind: "Var", name: this.expectIdent(), indices: [] }, line };
      }
      const target = this.parseLValue();
      this.expect("=");
      return { kind: "Assign", target, value: this.parseExpr(), line };
    }
    const decl = this.parseVarDecl();
    if (decl.decls.some(({ dims }) => dims.length > 0)) {
      throw new ParseError(`O comando 'para' não pode declarar vetores (linha ${line})`);
    }
    return { ...decl, line };
  }

  private parseForStep(): Stmt {
    const { line } = this.peek();
    const step = this.parseIdentStatement();
    if (step.kind !== "Assign") {
      throw new ParseError(`O incremento do comando 'para' deve ser uma atribuição, como i++ (linha ${line})`);
    }
    return { ...step, line };
  }

  private parseSwitch(): StmtKind {
    this.expect("escolha");
    this.expect("(");
    const expr = this.parseExpr();
    this.expect(")");
    this.expect("{");
    const cases: { value: Expr | null; body: Block }[] = [];
    this.breakableDepth++;
    while (this.at("caso")) {
      this.advance();
      let value: Expr | null = null;
      if (this.at("contrario")) {
        this.advance();
      } else {
        value = this.parseExpr();
      }
      this.expect(":");
      cases.push({ value, body: this.parseCaseBody() });
    }
    this.breakableDepth--;
    this.expect("}");
    return { kind: "Switch", expr, cases };
  }

  private parseCaseBody(): Block {
    if (!this.at("{")) return this.parseStatementsUntil("caso", "}");
    const body = this.parseBlock();
    // O Portugol Studio aceita, mas ignora, um `pare` depois das chaves: a execução segue para o próximo caso
    if (this.at("pare")) this.advance();
    return body;
  }

  private parseBreak(): StmtKind {
    const line = this.expect("pare").line;
    if (this.breakableDepth === 0) {
      throw new ParseError(
        `O comando 'pare' só pode ser usado dentro de enquanto, faca-enquanto, para ou escolha (linha ${line})`
      );
    }
    return { kind: "Break" };
  }

  private parseReturn(): StmtKind {
    this.expect("retorne");
    const next = this.peek();
    const hasValue = !this.at("}") && !(next.type === "ident" && STATEMENT_KEYWORDS.has(next.value));
    return { kind: "Return", value: hasValue ? this.parseExpr() : null };
  }

  private parseEscreva(): StmtKind {
    const { line } = this.expect("escreva");
    const args = this.parseArgs();
    if (args.length === 0) throw new ParseError(`Informe o que 'escreva' deve mostrar (linha ${line})`);
    return { kind: "Escreva", args };
  }

  private parseLeia(): StmtKind {
    this.expect("leia");
    this.expect("(");
    const targets: LValue[] = [];
    do {
      targets.push(this.parseLValue());
    } while (this.at(",") && this.advance());
    this.expect(")");
    return { kind: "Leia", targets };
  }

  /** Argumentos entre parênteses; cada um é uma expressão ou uma atribuição. */
  private parseArgs(): Expr[] {
    this.expect("(");
    const args: Expr[] = [];
    if (!this.at(")")) {
      do {
        const { line } = this.peek();
        const arg = this.parseExpr();
        const target = arg.kind === "Var" ? { name: arg.name, indices: arg.indices, line } : null;
        const value = target && this.parseAssignedValue(target);
        args.push(target && value ? { kind: "AssignExpr", target, value } : arg);
      } while (this.at(",") && this.advance());
    }
    this.expect(")");
    return args;
  }

  /** O que vem depois do nome em `x = 1`, `x += 1` ou `x *= 2`; null se não for uma atribuição. */
  private parseAssignedValue(target: LValue): Expr | null {
    if (this.at("=")) {
      this.advance();
      return this.parseExpr();
    }
    const op = ["+=", "-=", "*=", "/="].find((compound) => this.at(compound));
    if (!op) return null;
    this.advance();
    return { kind: "Binary", op: op[0], left: readOf(target), right: this.parseExpr() };
  }

  /** `++` ou `--` depois de uma variável. */
  private parsePostfix(target: LValue): Expr | null {
    if (!this.at("++") && !this.at("--")) return null;
    if (target.indices.length > 0 && this.nameFollowsPostfix()) return null;
    return stepOf(target, this.advance().value);
  }

  /** O Portugol Studio lê `v[0]++ escreva(...)` como `v[0]` seguido de `++escreva`. */
  private nameFollowsPostfix(): boolean {
    const next = this.peek(1);
    return next.type === "ident" && !RESERVED.has(next.value);
  }

  private parseLimpa(): StmtKind {
    const line = this.advance().line;
    this.expect("(");
    if (!this.at(")")) {
      throw new ParseError(`A função 'limpa' não espera nenhum parâmetro (linha ${line})`);
    }
    this.expect(")");
    return { kind: "Limpa" };
  }

  private parseLValue(): LValue {
    const line = this.peek().line;
    const name = this.expectIdent();
    const indices: Expr[] = [];
    while (this.at("[")) {
      this.advance();
      indices.push(this.parseExpr());
      this.expect("]");
    }
    return { name, indices, line };
  }

  private parseIdentStatement(): StmtKind {
    if (this.at("++") || this.at("--")) {
      const op = this.advance().value;
      const target = this.parseLValue();
      return { kind: "Assign", target, value: stepOf(target, op) };
    }
    const target = this.parseLValue();
    const value = this.parseAssignedValue(target) ?? this.parsePostfix(target);
    if (value) return { kind: "Assign", target, value };
    if (this.at("(") && target.indices.length === 0) {
      return { kind: "ExprStmt", expr: { kind: "Call", name: target.name, args: this.parseArgs() } };
    }
    const op = this.peek().value;
    if (op === "++" || op === "--") {
      throw new ParseError(
        `O Portugol Studio não aceita '${op}' em vetor ou matriz quando o próximo comando começa com um nome. ` +
          `Use, por exemplo, ${target.name}[i] = ${target.name}[i] ${op[0]} 1 (linha ${target.line})`
      );
    }
    throw new ParseError(
      `Esperava '=' ou '(' depois de '${target.name}' (linha ${this.peek().line})`
    );
  }

  // ── Expressões ──────────────────────────────────────────────────────
  parseExpr(): Expr {
    const operands = [this.parseUnary()];
    const ops: string[] = [];
    while (this.atBinaryOperator()) {
      ops.push(this.advance().value);
      operands.push(this.parseUnary());
    }
    const expr = group(operands, ops, PRECEDENCE);
    const typeTree = group(operands, ops, TYPE_PRECEDENCE);
    return expr.kind === "Binary" && !sameGrouping(expr, typeTree) ? { ...expr, typeTree } : expr;
  }

  private atBinaryOperator(): boolean {
    const { type, value } = this.peek();
    return (type === "ident" || type === "punct") && Object.hasOwn(PRECEDENCE, value);
  }

  private parseUnary(): Expr {
    if (this.at("+")) {
      this.advance(); // +x é o próprio x
      return this.parseUnary();
    }
    if (this.at("-")) {
      this.advance();
      return { kind: "Unary", op: "-", expr: this.parseUnary() };
    }
    if (this.at("nao")) {
      this.advance();
      return { kind: "Unary", op: "nao", expr: this.parseUnary() };
    }
    if (this.at("++") || this.at("--")) {
      const op = this.advance().value;
      const target = this.parseLValue();
      return { kind: "AssignExpr", target, value: stepOf(target, op) };
    }
    return this.parsePrimary();
  }

  private parsePrimary(): Expr {
    const t = this.peek();

    if (t.type === "number") {
      this.advance();
      return { kind: "NumberLit", value: parseFloat(t.value), isReal: Boolean(t.isReal) };
    }
    if (t.type === "string") {
      this.advance();
      return { kind: "StringLit", value: t.value };
    }
    if (t.type === "char") {
      this.advance();
      return { kind: "CharLit", value: t.value };
    }
    if (this.at("verdadeiro")) {
      this.advance();
      return { kind: "BoolLit", value: true };
    }
    if (this.at("falso")) {
      this.advance();
      return { kind: "BoolLit", value: false };
    }
    if (this.at("(")) {
      this.advance();
      const e = this.parseExpr();
      this.expect(")");
      return e;
    }
    if (t.type === "ident" && !RESERVED.has(t.value)) {
      const target = this.parseLValue();
      if (this.at("(") && target.indices.length === 0) {
        return { kind: "Call", name: target.name, args: this.parseArgs() };
      }
      const value = this.parsePostfix(target);
      return value ? { kind: "AssignExpr", target, value } : readOf(target);
    }

    throw new ParseError(`Expressão inválida perto de '${t.value}' (linha ${t.line})`);
  }
}
