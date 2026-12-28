import type { Block, LValue, Program, Stmt, VarDecl } from "./ast";

/** Erro que o Portugol Studio aponta antes de executar o programa. */
export class SemanticError extends Error {}

interface Declaration {
  what: string;
  isConst: boolean;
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
  for (const fn of program.functions) {
    globals.declare(fn.name, { what: "uma função", isConst: false }, fn.line);
  }
  for (const decl of program.globals) declareVars(decl, globals);

  for (const fn of program.functions) {
    const scope = new Names(globals);
    for (const param of fn.params) {
      scope.declare(param.name, { what: "um parâmetro", isConst: false }, fn.line);
    }
    checkBlock(fn.body, scope);
  }
}

function declareVars(stmt: VarDecl, scope: Names) {
  for (const { name, line } of stmt.decls) {
    scope.declare(name, { what: "uma variável", isConst: stmt.isConst }, line);
  }
}

function checkBlock(block: Block, scope: Names) {
  for (const stmt of block) checkStmt(stmt, scope);
}

function checkStmt(stmt: Stmt, scope: Names) {
  switch (stmt.kind) {
    case "VarDecl":
      declareVars(stmt, scope);
      return;
    case "Assign":
      checkNotConst(stmt.target, scope);
      return;
    case "Leia":
      // O Portugol Studio permite leia() em elemento de vetor constante
      if (stmt.target.indices.length === 0) checkNotConst(stmt.target, scope);
      return;
    case "If":
      checkBlock(stmt.then, new Names(scope));
      if (stmt.else) checkBlock(stmt.else, new Names(scope));
      return;
    case "While":
    case "DoWhile":
      checkBlock(stmt.body, new Names(scope));
      return;
    case "For": {
      const forScope = new Names(scope);
      if (stmt.init) checkStmt(stmt.init, forScope);
      if (stmt.step) checkStmt(stmt.step, forScope);
      checkBlock(stmt.body, new Names(forScope));
      return;
    }
    case "Switch": {
      const casesScope = new Names(scope); // os casos compartilham o mesmo escopo
      for (const { body } of stmt.cases) checkBlock(body, casesScope);
      return;
    }
  }
}

function checkNotConst(target: LValue, scope: Names) {
  if (scope.find(target.name)?.isConst) {
    throw new SemanticError(
      `'${target.name}' é uma constante e não pode ter seu valor alterado (linha ${target.line})`
    );
  }
}
