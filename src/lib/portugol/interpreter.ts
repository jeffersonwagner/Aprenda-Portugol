import { INT_MAX, INT_MIN, testsCasesInOrder } from "./ast";
import type {
  ArrayInit,
  Block,
  Expr,
  FuncDecl,
  LValue,
  PortugolType,
  Program,
  Stmt,
  VarDecl,
} from "./ast";
import { Real } from "./real";

export class RuntimeError extends Error {}

/** `inteiro` é um number comum; `real` é sempre uma instância de Real. */
type PortugolValue = number | Real | string | boolean | PortugolArray;
type PortugolArray = PortugolValue[];

interface VarSlot {
  type: PortugolType;
  dims: number;
  value: PortugolValue;
}

class Scope {
  private vars = new Map<string, VarSlot>();
  private parent: Scope | null;
  constructor(parent: Scope | null = null) {
    this.parent = parent;
  }

  declare(name: string, slot: VarSlot) {
    this.vars.set(name, slot);
  }

  private find(name: string): VarSlot {
    const slot = this.vars.get(name);
    if (slot) return slot;
    if (this.parent) return this.parent.find(name);
    throw new RuntimeError(`Variável '${name}' não foi declarada`);
  }

  get(name: string): VarSlot {
    return this.find(name);
  }
}

class ReturnSignal {
  value: PortugolValue | null;
  constructor(value: PortugolValue | null) {
    this.value = value;
  }
}

class BreakSignal {}

function defaultValue(type: PortugolType): PortugolValue {
  switch (type) {
    case "inteiro":
      return 0;
    case "real":
      return new Real(0);
    case "logico":
      return false;
    default:
      return "";
  }
}

/** Conversão implícita entre inteiro e real ao guardar um valor num tipo declarado. */
function convert(value: PortugolValue, type: PortugolType | null): PortugolValue {
  if (type === "real" && typeof value === "number") {
    return new Real(value);
  }
  if (type === "inteiro" && value instanceof Real) {
    if (Number.isNaN(value.value)) return 0;
    return Math.min(INT_MAX, Math.max(INT_MIN, Math.trunc(value.value))) + 0;
  }
  return value;
}

function makeArray(type: PortugolType, dims: number[]): PortugolValue {
  if (dims.length === 0) return defaultValue(type);
  const [first, ...rest] = dims;
  const arr: PortugolArray = [];
  for (let i = 0; i < first; i++) arr.push(makeArray(type, rest));
  return arr;
}

/** Tipo de um valor; null para textos cujo tipo (cadeia ou caracter) não dá para saber. */
function typeOf(value: PortugolValue, expr: Expr): PortugolType | null {
  if (typeof value === "number") return "inteiro";
  if (value instanceof Real) return "real";
  if (typeof value === "boolean") return "logico";
  if (expr.kind === "CharLit") return "caracter";
  if (expr.kind === "StringLit") return "cadeia";
  return null;
}

function quantity(n: number, noun: string): string {
  return `${n} ${noun}${n === 1 ? "" : "s"}`;
}

const MAX_STEPS = 300000;

export interface RunResult {
  output: string;
  error: string | null;
}

export function runProgram(program: Program, inputs: string[]): RunResult {
  const interp = new Interpreter(program, inputs);
  try {
    interp.run();
    return { output: interp.output, error: null };
  } catch (err) {
    const message =
      err instanceof RangeError
        ? "Estouro de pilha: verifique se a função tem uma condição de parada (recursão infinita)."
        : err instanceof Error
          ? err.message
          : String(err);
    return { output: interp.output, error: message };
  }
}

class Interpreter {
  output = "";
  private functions = new Map<string, FuncDecl>();
  private globals = new Scope();
  private program: Program;
  private steps = 0;
  private inputIndex = 0;

  private inputs: string[];

  constructor(program: Program, inputs: string[]) {
    this.program = program;
    this.inputs = inputs;
    for (const fn of program.functions) this.functions.set(fn.name, fn);
  }

  run() {
    const inicio = this.functions.get("inicio");
    if (!inicio) {
      throw new RuntimeError("Função 'inicio' não encontrada — todo programa precisa dela.");
    }
    for (const decl of this.program.globals) this.declare(decl, this.globals);
    this.callFunction(inicio, []);
  }

  private tick() {
    this.steps++;
    if (this.steps > MAX_STEPS) {
      throw new RuntimeError(
        "Tempo de execução excedido — verifique se há um laço infinito."
      );
    }
  }

  private callFunction(fn: FuncDecl, args: VarSlot[]): PortugolValue | null {
    const scope = new Scope(this.globals);
    fn.params.forEach((p, i) => scope.declare(p.name, args[i]));
    try {
      this.execBlock(fn.body, scope);
    } catch (signal) {
      if (signal instanceof ReturnSignal) {
        return signal.value === null ? null : convert(signal.value, fn.returnType);
      }
      throw signal;
    }
    return null;
  }

  private execBlock(block: Block, scope: Scope) {
    for (const stmt of block) this.execStmt(stmt, scope);
  }

  /** Executa um corpo de laço ou escolha; devolve false se ele foi encerrado por `pare`. */
  private execBreakable(block: Block, scope: Scope): boolean {
    try {
      this.execBlock(block, scope);
      return true;
    } catch (signal) {
      if (signal instanceof BreakSignal) return false;
      throw signal;
    }
  }

  private declare(stmt: VarDecl, scope: Scope) {
    for (const decl of stmt.decls) {
      const dims = decl.dims.map((d) =>
        d === null ? null : this.toNumber(this.evalExpr(d, scope))
      );
      let value: PortugolValue;
      if (decl.arrayInit) {
        value = this.evalArrayInit(decl.name, decl.arrayInit, stmt.varType, dims, scope);
      } else if (dims.length > 0) {
        value = makeArray(stmt.varType, dims.map(Number));
      } else if (decl.init) {
        value = convert(this.evalExpr(decl.init, scope), stmt.varType);
      } else {
        value = defaultValue(stmt.varType);
      }
      scope.declare(decl.name, { type: stmt.varType, dims: dims.length, value });
    }
  }

  private execStmt(stmt: Stmt, scope: Scope) {
    this.tick();
    switch (stmt.kind) {
      case "VarDecl":
        this.declare(stmt, scope);
        return;
      case "Assign": {
        const value = this.evalExpr(stmt.value, scope);
        this.setAt(stmt.target, value, scope);
        return;
      }
      case "If": {
        if (this.toBool(this.evalExpr(stmt.cond, scope))) {
          this.execBlock(stmt.then, new Scope(scope));
        } else if (stmt.else) {
          this.execBlock(stmt.else, new Scope(scope));
        }
        return;
      }
      case "While": {
        while (this.toBool(this.evalExpr(stmt.cond, scope))) {
          this.tick();
          if (!this.execBreakable(stmt.body, new Scope(scope))) break;
        }
        return;
      }
      case "DoWhile": {
        do {
          this.tick();
          if (!this.execBreakable(stmt.body, new Scope(scope))) break;
        } while (this.toBool(this.evalExpr(stmt.cond, scope)));
        return;
      }
      case "For": {
        const forScope = new Scope(scope);
        if (stmt.init) this.execStmt(stmt.init, forScope);
        while (stmt.cond === null || this.toBool(this.evalExpr(stmt.cond, forScope))) {
          this.tick();
          if (!this.execBreakable(stmt.body, new Scope(forScope))) break;
          if (stmt.step) this.execStmt(stmt.step, forScope);
        }
        return;
      }
      case "Switch": {
        const value = this.evalExpr(stmt.expr, scope);
        if (testsCasesInOrder(stmt.cases)) {
          for (const { value: caseValue, body } of stmt.cases) {
            const matches = caseValue === null || this.equals(this.evalExpr(caseValue, scope), value);
            if (matches && !this.execBreakable(body, new Scope(scope))) return;
          }
          return;
        }
        const match = stmt.cases.findIndex(
          (c) => c.value !== null && this.equals(this.evalExpr(c.value, scope), value)
        );
        const first = match >= 0 ? match : stmt.cases.findIndex((c) => c.value === null);
        if (first < 0) return;
        // Sem `pare`, a execução segue pelos casos seguintes
        const body = stmt.cases.slice(first).flatMap((c) => c.body);
        this.execBreakable(body, new Scope(scope));
        return;
      }
      case "Break":
        throw new BreakSignal();
      case "Return": {
        throw new ReturnSignal(stmt.value ? this.evalExpr(stmt.value, scope) : null);
      }
      case "ExprStmt": {
        this.evalExpr(stmt.expr, scope);
        return;
      }
      case "Escreva": {
        this.output += stmt.args.map((a) => this.display(this.evalExpr(a, scope))).join("");
        return;
      }
      case "Limpa": {
        this.output = "";
        return;
      }
      case "Leia": {
        for (const target of stmt.targets) {
          const raw = this.inputs[this.inputIndex];
          if (raw === undefined) {
            throw new RuntimeError(
              "O programa tentou ler mais valores do que os fornecidos neste exercício."
            );
          }
          this.inputIndex++;
          this.setAt(target, this.parseInput(raw, scope.get(target.name).type), scope);
        }
        return;
      }
    }
  }

  private evalArrayInit(
    name: string,
    init: ArrayInit,
    type: PortugolType,
    dims: (number | null)[],
    scope: Scope
  ): PortugolValue {
    const evalItems = (items: Expr[], size: number | null, target: string) => {
      if (size !== null && items.length !== size) {
        throw new RuntimeError(
          `A inicialização ${target} deve possuir ${quantity(size, "elemento")}, mas possui ${items.length}`
        );
      }
      return items.map((item) => {
        const value = this.evalExpr(item, scope);
        const found = typeOf(value, item);
        // Aqui o Portugol Studio não converte: um vetor real exige {1.0, 2.0}, não {1, 2}
        if (found !== type && !(found === null && (type === "cadeia" || type === "caracter"))) {
          throw new RuntimeError(
            `Tipos incompatíveis na inicialização de '${name}': esperava valores do tipo ${type}${
              found ? `, mas encontrei ${found}` : ""
            }`
          );
        }
        return value;
      });
    };

    if (init.kind === "Vetor") return evalItems(init.items, dims[0], `do vetor '${name}'`);

    const { rows } = init;
    const [rowCount, columnCount] = dims;
    if (rowCount !== null && rows.length !== rowCount) {
      throw new RuntimeError(
        `A inicialização da matriz '${name}' deve possuir ${quantity(rowCount, "linha")}, mas possui ${rows.length}`
      );
    }
    return rows.map((row, i) => evalItems(row, columnCount, `da linha ${i} da matriz '${name}'`));
  }

  private parseInput(raw: string, type: PortugolType): PortugolValue {
    switch (type) {
      case "inteiro": {
        const n = parseInt(raw, 10);
        if (Number.isNaN(n)) throw new RuntimeError(`Entrada inválida para inteiro: '${raw}'`);
        return n;
      }
      case "real": {
        const n = parseFloat(raw);
        if (Number.isNaN(n)) throw new RuntimeError(`Entrada inválida para real: '${raw}'`);
        return new Real(n);
      }
      case "logico":
        return raw.trim().toLowerCase() === "verdadeiro";
      default:
        return raw;
    }
  }

  /** Guarda o valor, convertido para o tipo da variável, e o devolve. */
  private setAt(target: LValue, value: PortugolValue, scope: Scope): PortugolValue {
    const slot = scope.get(target.name);
    const converted = convert(value, slot.type);
    if (target.indices.length === 0) {
      slot.value = converted;
      return converted;
    }
    let container = slot.value as PortugolArray;
    for (let i = 0; i < target.indices.length - 1; i++) {
      const idx = this.toNumber(this.evalExpr(target.indices[i], scope));
      this.checkIndex(container, idx, target.name);
      container = container[idx] as PortugolArray;
    }
    const lastIdx = this.toNumber(
      this.evalExpr(target.indices[target.indices.length - 1], scope)
    );
    this.checkIndex(container, lastIdx, target.name);
    container[lastIdx] = converted;
    return converted;
  }

  private checkIndex(container: PortugolArray, idx: number, name: string) {
    if (!Array.isArray(container) || idx < 0 || idx >= container.length) {
      throw new RuntimeError(
        `Índice ${idx} fora dos limites do vetor/matriz '${name}' (tamanho ${
          Array.isArray(container) ? container.length : 0
        })`
      );
    }
  }

  private evalExpr(expr: Expr, scope: Scope): PortugolValue {
    switch (expr.kind) {
      case "NumberLit":
        return expr.isReal ? new Real(expr.value) : expr.value;
      case "StringLit":
        return expr.value;
      case "CharLit":
        return expr.value;
      case "BoolLit":
        return expr.value;
      case "Var": {
        const slot = scope.get(expr.name);
        if (expr.indices.length === 0) return slot.value;
        let value: PortugolValue = slot.value;
        for (const idxExpr of expr.indices) {
          const idx = this.toNumber(this.evalExpr(idxExpr, scope));
          const arr = value as PortugolArray;
          this.checkIndex(arr, idx, expr.name);
          value = arr[idx];
        }
        return value;
      }
      case "Unary": {
        const v = this.evalExpr(expr.expr, scope);
        if (expr.op !== "-") return !this.toBool(v);
        return v instanceof Real ? new Real(-v.value) : -this.toNumber(v) | 0;
      }
      case "Binary":
        return this.evalBinary(expr, scope);
      case "AssignExpr":
        return this.setAt(expr.target, this.evalExpr(expr.value, scope), scope);
      case "Call": {
        const fn = this.functions.get(expr.name);
        if (!fn) throw new RuntimeError(`Função '${expr.name}' não foi declarada`);
        const args = fn.params.map(({ type, dims, byRef }, i): VarSlot => {
          const arg = expr.args[i];
          // Com &, o parâmetro é a própria variável de quem chamou
          if (byRef && dims === 0 && arg.kind === "Var") return scope.get(arg.name);
          return { type, dims, value: convert(this.evalExpr(arg, scope), type) };
        });
        const result = this.callFunction(fn, args);
        return result ?? 0;
      }
    }
  }

  private evalBinary(expr: Extract<Expr, { kind: "Binary" }>, scope: Scope): PortugolValue {
    if (expr.op === "e") {
      return this.toBool(this.evalExpr(expr.left, scope)) && this.toBool(this.evalExpr(expr.right, scope));
    }
    if (expr.op === "ou") {
      return this.toBool(this.evalExpr(expr.left, scope)) || this.toBool(this.evalExpr(expr.right, scope));
    }

    const left = this.evalExpr(expr.left, scope);
    const right = this.evalExpr(expr.right, scope);

    switch (expr.op) {
      case "+":
        if (typeof left === "string" || typeof right === "string") {
          return this.display(left) + this.display(right);
        }
        return this.arithmetic(left, right, (a, b) => a + b);
      case "-":
        return this.arithmetic(left, right, (a, b) => a - b);
      case "*":
        // Math.imul: o produto de dois inteiros pode não caber com exatidão num number
        if (typeof left === "number" && typeof right === "number") return Math.imul(left, right);
        return this.arithmetic(left, right, (a, b) => a * b);
      case "/": {
        if (typeof left === "number" && typeof right === "number") {
          if (right === 0) throw new RuntimeError("Divisão por zero");
          return (left / right) | 0;
        }
        return this.arithmetic(left, right, (a, b) => a / b);
      }
      case "%": {
        if (this.toNumber(right) === 0) throw new RuntimeError("Divisão por zero (módulo)");
        return this.arithmetic(left, right, (a, b) => a % b);
      }
      case "==":
        return this.equals(left, right);
      case "!=":
        return !this.equals(left, right);
      case "<":
        return this.toNumber(left) < this.toNumber(right);
      case "<=":
        return this.toNumber(left) <= this.toNumber(right);
      case ">":
        return this.toNumber(left) > this.toNumber(right);
      case ">=":
        return this.toNumber(left) >= this.toNumber(right);
      default:
        throw new RuntimeError(`Operador desconhecido '${expr.op}'`);
    }
  }

  /** O resultado só é inteiro quando os dois operandos são inteiros; `| 0` o mantém em 32 bits, dando a volta. */
  private arithmetic(
    left: PortugolValue,
    right: PortugolValue,
    op: (a: number, b: number) => number
  ): PortugolValue {
    const result = op(this.toNumber(left), this.toNumber(right));
    return typeof left === "number" && typeof right === "number" ? result | 0 : new Real(result);
  }

  private equals(a: PortugolValue, b: PortugolValue): boolean {
    if (typeof a === "number" || typeof b === "number" || a instanceof Real || b instanceof Real) {
      return this.toNumber(a) === this.toNumber(b);
    }
    return a === b;
  }

  private toNumber(v: PortugolValue): number {
    if (typeof v === "number") return v;
    if (v instanceof Real) return v.value;
    if (typeof v === "boolean") return v ? 1 : 0;
    const n = parseFloat(v as string);
    if (Number.isNaN(n)) throw new RuntimeError(`Valor '${v}' não é um número`);
    return n;
  }

  private toBool(v: PortugolValue): boolean {
    if (typeof v === "boolean") return v;
    if (typeof v === "number" || v instanceof Real) return this.toNumber(v) !== 0;
    return Boolean(v);
  }

  private display(v: PortugolValue): string {
    if (typeof v === "boolean") return v ? "verdadeiro" : "falso";
    if (Array.isArray(v)) return "[vetor]";
    return String(v);
  }
}
