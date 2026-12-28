import { tokenize, type Token } from "./lexer";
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
  if (!["NumberLit", "StringLit", "CharLit", "BoolLit"].includes(value.kind)) {
    throw new ParseError(
      `A constante '${name}' deve ser inicializada com um valor ao invés de uma expressão (linha ${line})`
    );
  }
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
    if (this.peek().type === "ident") return this.parseIdentStatement();

    const t = this.peek();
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
      } else if (dims.includes(null)) {
        throw new ParseError(
          `Informe o tamanho de '${name}' ou inicialize com valores entre chaves (linha ${this.peek().line})`
        );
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

  private parseIf(): Stmt {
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

  private parseWhile(): Stmt {
    this.expect("enquanto");
    this.expect("(");
    const cond = this.parseExpr();
    this.expect(")");
    const body = this.parseLoopBody();
    return { kind: "While", cond, body };
  }

  private parseDoWhile(): Stmt {
    this.expect("faca");
    const body = this.parseLoopBody();
    this.expect("enquanto");
    this.expect("(");
    const cond = this.parseExpr();
    this.expect(")");
    return { kind: "DoWhile", body, cond };
  }

  private parseFor(): Stmt {
    this.expect("para");
    this.expect("(");
    const init = this.at(";") ? null : this.parseForHeaderStmt();
    this.expect(";");
    const cond = this.at(";") ? null : this.parseExpr();
    this.expect(";");
    const step = this.at(")") ? null : this.parseForHeaderStmt();
    this.expect(")");
    const body = this.parseLoopBody();
    return { kind: "For", init, cond, step, body };
  }

  /** Var-decl-with-init or assignment/increment, used inside `para (...)`. */
  private parseForHeaderStmt(): Stmt {
    if (this.isTypeKeyword()) return this.parseVarDecl();
    return this.parseIdentStatement();
  }

  private parseSwitch(): Stmt {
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
      cases.push({ value, body: this.parseStatementsUntil("caso", "}") });
    }
    this.breakableDepth--;
    this.expect("}");
    return { kind: "Switch", expr, cases };
  }

  private parseBreak(): Stmt {
    const line = this.expect("pare").line;
    if (this.breakableDepth === 0) {
      throw new ParseError(
        `O comando 'pare' só pode ser usado dentro de enquanto, faca-enquanto, para ou escolha (linha ${line})`
      );
    }
    return { kind: "Break" };
  }

  private parseReturn(): Stmt {
    this.expect("retorne");
    const next = this.peek();
    const hasValue = !this.at("}") && !(next.type === "ident" && STATEMENT_KEYWORDS.has(next.value));
    return { kind: "Return", value: hasValue ? this.parseExpr() : null };
  }

  private parseEscreva(): Stmt {
    this.expect("escreva");
    this.expect("(");
    const args: Expr[] = [];
    if (!this.at(")")) {
      do {
        args.push(this.parseExpr());
      } while (this.at(",") && this.advance());
    }
    this.expect(")");
    return { kind: "Escreva", args };
  }

  private parseLeia(): Stmt {
    this.expect("leia");
    this.expect("(");
    const target = this.parseLValue();
    this.expect(")");
    return { kind: "Leia", target };
  }

  private parseLimpa(): Stmt {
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

  private parseIdentStatement(): Stmt {
    const target = this.parseLValue();
    if (this.at("=")) {
      this.advance();
      const value = this.parseExpr();
      return { kind: "Assign", target, value };
    }
    if (this.at("++") || this.at("--")) {
      const op = this.advance().value === "++" ? "+" : "-";
      return {
        kind: "Assign",
        target,
        value: {
          kind: "Binary",
          op,
          left: { kind: "Var", name: target.name, indices: target.indices },
          right: { kind: "NumberLit", value: 1, isReal: false },
        },
      };
    }
    if (this.at("(")) {
      this.advance();
      const args: Expr[] = [];
      if (!this.at(")")) {
        do {
          args.push(this.parseExpr());
        } while (this.at(",") && this.advance());
      }
      this.expect(")");
      return { kind: "ExprStmt", expr: { kind: "Call", name: target.name, args } };
    }
    throw new ParseError(
      `Esperava '=' ou '(' depois de '${target.name}' (linha ${this.peek().line})`
    );
  }

  // ── Expressões (precedência crescente) ──────────────────────────────
  parseExpr(): Expr {
    return this.parseOr();
  }

  private parseOr(): Expr {
    let left = this.parseAnd();
    while (this.at("ou")) {
      this.advance();
      left = { kind: "Binary", op: "ou", left, right: this.parseAnd() };
    }
    return left;
  }

  private parseAnd(): Expr {
    let left = this.parseEquality();
    while (this.at("e")) {
      this.advance();
      left = { kind: "Binary", op: "e", left, right: this.parseEquality() };
    }
    return left;
  }

  private parseEquality(): Expr {
    let left = this.parseRelational();
    while (this.at("==") || this.at("!=")) {
      const op = this.advance().value;
      left = { kind: "Binary", op, left, right: this.parseRelational() };
    }
    return left;
  }

  private parseRelational(): Expr {
    let left = this.parseAdditive();
    while (this.at("<") || this.at("<=") || this.at(">") || this.at(">=")) {
      const op = this.advance().value;
      left = { kind: "Binary", op, left, right: this.parseAdditive() };
    }
    return left;
  }

  private parseAdditive(): Expr {
    let left = this.parseMultiplicative();
    while (this.at("+") || this.at("-")) {
      const op = this.advance().value;
      left = { kind: "Binary", op, left, right: this.parseMultiplicative() };
    }
    return left;
  }

  private parseMultiplicative(): Expr {
    let left = this.parseUnary();
    while (this.at("*") || this.at("/") || this.at("%")) {
      const op = this.advance().value;
      left = { kind: "Binary", op, left, right: this.parseUnary() };
    }
    return left;
  }

  private parseUnary(): Expr {
    if (this.at("-")) {
      this.advance();
      return { kind: "Unary", op: "-", expr: this.parseUnary() };
    }
    if (this.at("nao")) {
      this.advance();
      return { kind: "Unary", op: "nao", expr: this.parseUnary() };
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
    if (t.type === "ident") {
      const name = this.advance().value;
      if (this.at("(")) {
        this.advance();
        const args: Expr[] = [];
        if (!this.at(")")) {
          do {
            args.push(this.parseExpr());
          } while (this.at(",") && this.advance());
        }
        this.expect(")");
        return { kind: "Call", name, args };
      }
      const indices: Expr[] = [];
      while (this.at("[")) {
        this.advance();
        indices.push(this.parseExpr());
        this.expect("]");
      }
      return { kind: "Var", name, indices };
    }

    throw new ParseError(`Expressão inválida perto de '${t.value}' (linha ${t.line})`);
  }
}
