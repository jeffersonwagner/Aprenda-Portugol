import { INT_MAX, INT_MIN, testsCasesInOrder } from "./ast";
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
import { LIBRARIES, SORTEIA, type Clock, type LibraryFunction } from "./libraries";
import { Real } from "./real";
import {
  applyBinary,
  applyUnary,
  convert,
  defaultValue,
  display,
  equals,
  RuntimeError,
  toInteger,
  toNumber,
  type PortugolArray,
  type PortugolValue,
} from "./values";

interface VarSlot {
  type: PortugolType;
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

function makeArray(type: PortugolType, dims: number[]): PortugolValue {
  if (dims.length === 0) return defaultValue(type);
  const [first, ...rest] = dims;
  const arr: PortugolArray = [];
  for (let i = 0; i < first; i++) arr.push(makeArray(type, rest));
  return arr;
}

/** Lê o que foi digitado, aceitando só o que o Portugol Studio aceita para o tipo. */
function parseInput(raw: string, type: PortugolType): PortugolValue {
  switch (type) {
    case "inteiro":
      if (/^[+-]?\d+$/.test(raw) && Number(raw) >= INT_MIN && Number(raw) <= INT_MAX) return Number(raw) + 0;
      break;
    case "real":
      if (/^\s*[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?\s*$/i.test(raw)) return new Real(Number(raw));
      break;
    case "logico":
      if (raw === "verdadeiro" || raw === "falso") return raw === "verdadeiro";
      break;
    case "caracter":
      if (raw !== "") return raw[0];
      break;
    default:
      return raw;
  }
  throw new RuntimeError(`Entrada inválida para ${type}: '${raw}'`);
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
  /** Variáveis que o programa inteiro divide (ver `shared` em ast.ts). */
  private shared = new Map<VarDeclEntry | Param, VarSlot>();
  private program: Program;
  private steps = 0;
  private inputIndex = 0;
  private waited = 0;
  private startedAt = Date.now();
  private clock: Clock = {
    wait: (milliseconds) => {
      this.waited += milliseconds;
    },
    elapsed: () => Date.now() - this.startedAt + this.waited,
  };

  private inputs: string[];

  constructor(program: Program, inputs: string[]) {
    this.program = program;
    this.inputs = inputs;
    for (const fn of program.functions) this.functions.set(fn.name, fn);
  }

  run() {
    const inicio = this.functions.get("inicio");
    if (!inicio) return; // o verificador já recusou o programa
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

  /** Lugar de uma variável ou parâmetro: novo a cada vez, a não ser que seja compartilhado. */
  private slotFor(node: VarDeclEntry | Param, type: PortugolType): VarSlot {
    const existing = this.shared.get(node);
    if (existing) return existing;
    const slot = { type, value: defaultValue(type) };
    if (node.shared) this.shared.set(node, slot);
    return slot;
  }

  private declare(stmt: VarDecl, scope: Scope) {
    for (const decl of stmt.decls) {
      const slot = this.slotFor(decl, stmt.varType);
      if (decl.arrayInit) {
        slot.value = this.evalArrayInit(decl.arrayInit, scope);
      } else if (decl.dims.length > 0) {
        const dims = decl.dims.map((d) => (d === null ? 0 : toNumber(this.evalExpr(d, scope))));
        const negative = dims.find((size) => size < 0);
        if (negative !== undefined) {
          throw new RuntimeError(`O tamanho de '${decl.name}' não pode ser negativo (${negative})`);
        }
        slot.value = makeArray(stmt.varType, dims);
      } else if (decl.init) {
        slot.value = convert(this.evalExpr(decl.init, scope), stmt.varType);
      }
      scope.declare(decl.name, slot);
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
        if (this.evalExpr(stmt.cond, scope)) {
          this.execBlock(stmt.then, new Scope(scope));
        } else if (stmt.else) {
          this.execBlock(stmt.else, new Scope(scope));
        }
        return;
      }
      case "While": {
        while (this.evalExpr(stmt.cond, scope)) {
          this.tick();
          if (!this.execBreakable(stmt.body, new Scope(scope))) break;
        }
        return;
      }
      case "DoWhile": {
        do {
          this.tick();
          if (!this.execBreakable(stmt.body, new Scope(scope))) break;
        } while (this.evalExpr(stmt.cond, scope));
        return;
      }
      case "For": {
        const forScope = new Scope(scope);
        if (stmt.init) this.execStmt(stmt.init, forScope);
        while (stmt.cond === null || this.evalExpr(stmt.cond, forScope)) {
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
            const matches = caseValue === null || equals(this.evalExpr(caseValue, scope), value);
            if (matches && !this.execBreakable(body, new Scope(scope))) return;
          }
          return;
        }
        const match = stmt.cases.findIndex(
          (c) => c.value !== null && equals(this.evalExpr(c.value, scope), value)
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
        // Calculado antes: uma função chamada aqui também pode escrever
        const text = stmt.args.map((arg) => display(this.evalExpr(arg, scope))).join("");
        this.output += text;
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
          this.setAt(target, parseInput(raw, scope.get(target.name).type), scope);
        }
        return;
      }
    }
  }

  private evalArrayInit(init: ArrayInit, scope: Scope): PortugolValue {
    const evalItems = (items: Expr[]) => items.map((item) => this.evalExpr(item, scope));
    return init.kind === "Vetor" ? evalItems(init.items) : init.rows.map(evalItems);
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
      const idx = toNumber(this.evalExpr(target.indices[i], scope));
      this.checkIndex(container, idx, target.name);
      container = container[idx] as PortugolArray;
    }
    const lastIdx = toNumber(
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
        if (expr.library) return LIBRARIES.get(expr.library)!.constants[expr.name].value;
        const slot = scope.get(expr.name);
        if (expr.indices.length === 0) return slot.value;
        let value: PortugolValue = slot.value;
        for (const idxExpr of expr.indices) {
          const idx = toNumber(this.evalExpr(idxExpr, scope));
          const arr = value as PortugolArray;
          this.checkIndex(arr, idx, expr.name);
          value = arr[idx];
        }
        return value;
      }
      case "Unary":
        return applyUnary(expr.op, this.evalExpr(expr.expr, scope));
      case "Binary":
        return expr.exec ? this.evalExpr(expr.exec, scope) : this.evalBinary(expr, scope);
      case "ToInteger":
        return toInteger(this.evalExpr(expr.expr, scope));
      case "AssignExpr":
        return this.setAt(expr.target, this.evalExpr(expr.value, scope), scope);
      case "Call": {
        if (expr.library) return this.callLibrary(LIBRARIES.get(expr.library)!.functions[expr.name], expr.args, scope);
        if (expr.name === "sorteia") return this.callLibrary(SORTEIA, expr.args, scope);
        const fn = this.functions.get(expr.name)!; // o verificador já conferiu o nome e os argumentos
        const args = fn.params.map(({ type, dims, byRef }, i): VarSlot => {
          const arg = expr.args[i];
          // Com &, o parâmetro é a própria variável de quem chamou
          if (byRef && dims === 0 && arg.kind === "Var") return scope.get(arg.name);
          return { type, value: convert(this.evalExpr(arg, scope), type) };
        });
        const slots = fn.params.map((param, i) =>
          param.shared ? Object.assign(this.slotFor(param, param.type), { value: args[i].value }) : args[i]
        );
        return this.callFunction(fn, slots);
      }
    }
  }

  private callLibrary({ params, run }: LibraryFunction, args: Expr[], scope: Scope): PortugolValue {
    const values = params.map(({ name, type }, i) => {
      const value = convert(this.evalExpr(args[i], scope), type);
      if (value === null) throw new RuntimeError(`A cadeia passada em '${name}' ainda está sem valor`);
      return value;
    });
    return run(values, this.clock);
  }

  private evalBinary({ op, left, right }: Extract<Expr, { kind: "Binary" }>, scope: Scope): PortugolValue {
    const leftValue = this.evalExpr(left, scope);
    if (op === "e") return leftValue && this.evalExpr(right, scope);
    if (op === "ou") return leftValue || this.evalExpr(right, scope);

    const rightValue = this.evalExpr(right, scope);
    if (leftValue === null && (op === "==" || op === "!=")) {
      if (left.kind === "Var" && left.indices.length > 0) return applyBinary(op, "", rightValue);
      throw new RuntimeError("Esta cadeia ainda não tem valor e não pode ser comparada");
    }
    return applyBinary(op, leftValue, rightValue);
  }
}
