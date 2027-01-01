import type { Block, Expr, FuncDecl, LValue, PortugolType, Program, Stmt, VarDecl } from "./ast";

/** Erro que o Portugol Studio aponta antes de executar o programa. */
export class SemanticError extends Error {}

interface Declaration {
  what: string;
  isConst: boolean;
  /** null para funções, que não têm valor próprio. */
  type: PortugolType | null;
  dims: number;
}

class Names {
  private names = new Map<string, Declaration>();
  private parent: Names | null;
  constructor(parent: Names | null = null) {
    this.parent = parent;
  }

  declare(name: string, declaration: Declaration, line: number) {
    const previous = this.findInFunction(name);
    if (previous) {
      throw new SemanticError(`O símbolo '${name}' já foi declarado como ${previous.what} (linha ${line})`);
    }
    this.names.set(name, declaration);
  }

  /** Um nome só pode ser reaproveitado para ocultar uma global, nunca um bloco externo da função. */
  private findInFunction(name: string): Declaration | undefined {
    const own = this.names.get(name);
    if (own) return own;
    const parentIsGlobal = this.parent !== null && this.parent.parent === null;
    return parentIsGlobal ? undefined : this.parent?.findInFunction(name);
  }

  find(name: string): Declaration | null {
    return this.names.get(name) ?? this.parent?.find(name) ?? null;
  }
}

/** Verificações feitas antes da execução. Nomes não declarados são tratados pelo interpretador. */
export function check(program: Program) {
  const globals = new Names();
  const functions = new Map(program.functions.map((fn) => [fn.name, fn]));
  for (const fn of program.functions) {
    globals.declare(fn.name, { what: "uma função", isConst: false, type: null, dims: 0 }, fn.line);
  }
  for (const decl of program.globals) checkVarDecl(decl, globals, functions);

  for (const fn of program.functions) {
    const scope = new Names(globals);
    for (const param of fn.params) {
      const { type, dims } = param;
      scope.declare(param.name, { what: "um parâmetro", isConst: false, type, dims }, fn.line);
    }
    checkBlock(fn.body, scope, functions);
  }
}

type Functions = Map<string, FuncDecl>;

function checkVarDecl(stmt: VarDecl, scope: Names, functions: Functions) {
  for (const { name, dims, init, arrayInit, line } of stmt.decls) {
    checkExprs(dims, scope, functions);
    checkExprs([init], scope, functions);
    if (arrayInit) {
      checkExprs(arrayInit.kind === "Vetor" ? arrayInit.items : arrayInit.rows.flat(), scope, functions);
    }
    scope.declare(
      name,
      { what: "uma variável", isConst: stmt.isConst, type: stmt.varType, dims: dims.length },
      line
    );
  }
}

function checkBlock(block: Block, scope: Names, functions: Functions) {
  for (const stmt of block) checkStmt(stmt, scope, functions);
}

function checkStmt(stmt: Stmt, scope: Names, functions: Functions) {
  switch (stmt.kind) {
    case "VarDecl":
      checkVarDecl(stmt, scope, functions);
      return;
    case "Assign":
      checkNotConst(stmt.target, scope);
      checkExprs([...stmt.target.indices, stmt.value], scope, functions);
      return;
    case "Leia":
      // O Portugol Studio permite leia() em elemento de vetor constante
      for (const target of stmt.targets) {
        if (target.indices.length === 0) checkNotConst(target, scope);
        checkExprs(target.indices, scope, functions);
      }
      return;
    case "Escreva":
      checkExprs(stmt.args, scope, functions);
      return;
    case "ExprStmt":
      checkExprs([stmt.expr], scope, functions);
      return;
    case "Return":
      checkExprs([stmt.value], scope, functions);
      return;
    case "If":
      checkExprs([stmt.cond], scope, functions);
      checkBlock(stmt.then, new Names(scope), functions);
      if (stmt.else) checkBlock(stmt.else, new Names(scope), functions);
      return;
    case "While":
    case "DoWhile":
      checkExprs([stmt.cond], scope, functions);
      checkBlock(stmt.body, new Names(scope), functions);
      return;
    case "For": {
      const forScope = new Names(scope);
      if (stmt.init) checkStmt(stmt.init, forScope, functions);
      checkExprs([stmt.cond], forScope, functions);
      if (stmt.step) checkStmt(stmt.step, forScope, functions);
      checkBlock(stmt.body, new Names(forScope), functions);
      return;
    }
    case "Switch": {
      checkExprs([stmt.expr, ...stmt.cases.map((c) => c.value)], scope, functions);
      const casesScope = new Names(scope); // os casos compartilham o mesmo escopo
      for (const { body } of stmt.cases) checkBlock(body, casesScope, functions);
      return;
    }
  }
}

function checkExprs(exprs: (Expr | null)[], scope: Names, functions: Functions) {
  for (const expr of exprs) {
    switch (expr?.kind) {
      case "Var":
        checkExprs(expr.indices, scope, functions);
        break;
      case "Unary":
        checkExprs([expr.expr], scope, functions);
        break;
      case "Binary":
        checkExprs([expr.left, expr.right], scope, functions);
        break;
      case "AssignExpr":
        checkNotConst(expr.target, scope);
        checkExprs([...expr.target.indices, expr.value], scope, functions);
        break;
      case "Call": {
        checkExprs(expr.args, scope, functions);
        const fn = functions.get(expr.name);
        if (fn) checkArguments(fn, expr.args, scope);
        break;
      }
    }
  }
}

function checkArguments(fn: FuncDecl, args: Expr[], scope: Names) {
  const expected = fn.params.length;
  if (args.length !== expected) {
    throw new SemanticError(
      `A função '${fn.name}' espera ${expected} parâmetro${expected === 1 ? "" : "s"}, mas recebeu ${args.length}`
    );
  }
  fn.params.forEach((param, i) => {
    // Vetores e matrizes são sempre passados por referência, com ou sem &
    if (!param.byRef || param.dims > 0) return;
    const what = `O parâmetro '${param.name}' da função '${fn.name}'`;
    const arg = args[i];
    const variable = arg.kind === "Var" && arg.indices.length === 0 ? scope.find(arg.name) : undefined;
    if (variable === null) return; // nome não declarado: quem avisa é o interpretador
    if (arg.kind !== "Var" || !variable || variable.isConst) {
      throw new SemanticError(
        `${what} espera uma referência: passe uma variável, e não um valor, expressão, constante ou elemento de vetor`
      );
    }
    if (variable.dims > 0) {
      throw new SemanticError(
        `${what} espera um valor, mas '${arg.name}' é ${variable.dims === 1 ? "um vetor" : "uma matriz"}`
      );
    }
    if (variable.type !== null && variable.type !== param.type) {
      throw new SemanticError(
        `${what} espera uma variável do tipo ${param.type}, mas '${arg.name}' é do tipo ${variable.type}`
      );
    }
  });
}

function checkNotConst(target: LValue, scope: Names) {
  if (scope.find(target.name)?.isConst) {
    throw new SemanticError(
      `'${target.name}' é uma constante e não pode ter seu valor alterado (linha ${target.line})`
    );
  }
}
