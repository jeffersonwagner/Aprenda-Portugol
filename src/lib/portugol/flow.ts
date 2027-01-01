import { testsCasesInOrder } from "./ast";
import { Real } from "./real";
import type { Block, Expr, FuncDecl, LValue, Stmt } from "./ast";
import { applyBinary, applyUnary, RuntimeError, toInteger, type PortugolValue } from "./values";

/**
 * O Portugol Studio traduz o programa para Java, e o compilador Java recusa o que não consegue garantir:
 * variável que pode chegar sem valor a um uso, comando que nunca será executado e função que pode
 * terminar sem `retorne`. Esta análise segue as mesmas regras.
 */
export function checkFlow<T extends object>(
  fn: FuncDecl,
  /** Declaração de cada uso de variável e de cada variável local que nasce sem valor. */
  declarationOf: Map<object, T>,
  refuse: (message: string, line: number) => never
) {
  /** Variáveis que podem estar sem valor neste ponto. Fica vazio onde a execução não chega. */
  let missing: ReadonlySet<T> = new Set();
  let alive = true;
  let line = fn.line;
  /** Um por laço ou escolha em volta: o que pode faltar quando um `pare` o encerra; null se não há `pare`. */
  const breaks: { missing: ReadonlySet<T> | null }[] = [];

  const union = (a: ReadonlySet<T>, b: ReadonlySet<T>) => new Set([...a, ...b]);
  const nothing: ReadonlySet<T> = new Set();

  function stop() {
    alive = false;
    missing = nothing;
  }

  function assign(target: LValue) {
    target.indices.forEach(read);
    const declaration = declarationOf.get(target);
    if (!declaration) return;
    if (target.indices.length > 0) checkPresent(target.name, declaration); // vetor sem tamanho
    else missing = new Set([...missing].filter((other) => other !== declaration));
  }

  function checkPresent(name: string, declaration: T) {
    if (missing.has(declaration)) {
      refuse(`A variável '${name}' pode chegar aqui sem valor: dê um valor a ela em todos os caminhos`, line);
    }
  }

  function read(expr: Expr) {
    switch (expr.kind) {
      case "Var": {
        expr.indices.forEach(read);
        const declaration = declarationOf.get(expr);
        if (declaration) checkPresent(expr.name, declaration);
        return;
      }
      case "Unary":
      case "ToInteger":
        read(expr.expr);
        return;
      case "Binary": {
        const { whenTrue, whenFalse } = test(expr);
        missing = union(whenTrue, whenFalse);
        return;
      }
      case "AssignExpr":
        read(expr.value);
        assign(expr.target);
        return;
      case "Call":
        expr.args.forEach(read);
    }
  }

  /** Lê uma condição e devolve o que pode faltar quando ela é verdadeira e quando é falsa. */
  function test(cond: Expr): { whenTrue: ReadonlySet<T>; whenFalse: ReadonlySet<T> } {
    const expr = cond.kind === "Binary" && cond.exec ? cond.exec : cond;
    const value = constantValue(expr);
    if (value === true) return { whenTrue: missing, whenFalse: nothing };
    if (value === false) return { whenTrue: nothing, whenFalse: missing };
    if (expr.kind === "Unary" && expr.op === "nao") {
      const { whenTrue, whenFalse } = test(expr.expr);
      return { whenTrue: whenFalse, whenFalse: whenTrue };
    }
    if (expr.kind === "Binary" && (expr.op === "e" || expr.op === "ou")) {
      const left = test(expr.left);
      missing = expr.op === "e" ? left.whenTrue : left.whenFalse;
      const right = test(expr.right);
      return expr.op === "e"
        ? { whenTrue: right.whenTrue, whenFalse: union(left.whenFalse, right.whenFalse) }
        : { whenTrue: union(left.whenTrue, right.whenTrue), whenFalse: right.whenFalse };
    }
    if (expr.kind === "Binary") {
      read(expr.left);
      read(expr.right);
    } else {
      read(expr);
    }
    return { whenTrue: missing, whenFalse: missing };
  }

  function block(stmts: Block) {
    for (const stmt of stmts) {
      if (!alive) refuse("Este comando nunca será executado", stmt.line);
      line = stmt.line;
      run(stmt);
    }
  }

  function breakable(body: () => void): { missing: ReadonlySet<T> | null } {
    const exit: { missing: ReadonlySet<T> | null } = { missing: null };
    breaks.push(exit);
    body();
    breaks.pop();
    return exit;
  }

  /** Estado depois de um laço: a condição ficou falsa ou houve um `pare`. */
  function leaveLoop(endless: boolean, whenFalse: ReadonlySet<T>, exit: { missing: ReadonlySet<T> | null }) {
    alive = !endless || exit.missing !== null;
    missing = union(endless ? nothing : whenFalse, exit.missing ?? nothing);
  }

  function run(stmt: Stmt) {
    switch (stmt.kind) {
      case "VarDecl":
        for (const decl of stmt.decls) {
          if (decl.init) read(decl.init);
          if (decl.arrayInit) {
            (decl.arrayInit.kind === "Vetor" ? decl.arrayInit.items : decl.arrayInit.rows.flat()).forEach(read);
          }
          const declaration = declarationOf.get(decl);
          // A variável passada por & em algum lugar já nasce com um valor padrão
          if (declaration && !decl.shared) missing = union(missing, new Set([declaration]));
        }
        return;
      case "Assign":
        read(stmt.value);
        assign(stmt.target);
        return;
      case "Leia":
        stmt.targets.forEach(assign);
        return;
      case "Escreva":
        stmt.args.forEach(read);
        return;
      case "ExprStmt":
        read(stmt.expr);
        return;
      case "Limpa":
        return;
      case "Return":
        if (stmt.value) read(stmt.value);
        stop();
        return;
      case "Break": {
        const exit = breaks[breaks.length - 1];
        exit.missing = union(exit.missing ?? nothing, missing);
        stop();
        return;
      }
      case "If": {
        const { whenTrue, whenFalse } = test(stmt.cond);
        missing = whenTrue;
        block(stmt.then);
        const afterThen = { alive, missing };
        alive = true;
        missing = whenFalse;
        block(stmt.else ?? []);
        alive = alive || afterThen.alive;
        missing = union(missing, afterThen.missing);
        return;
      }
      case "While": {
        const always = loopConstant(stmt.cond);
        const { whenTrue, whenFalse } = testLoop(stmt.cond);
        const exit = breakable(() => loopBody(always, whenTrue, stmt.body));
        leaveLoop(always === true, whenFalse, exit);
        return;
      }
      case "For": {
        if (stmt.init) run(stmt.init);
        const always = stmt.cond ? constantValue(stmt.cond) : true;
        const { whenTrue, whenFalse } = stmt.cond ? test(stmt.cond) : { whenTrue: missing, whenFalse: nothing };
        const exit = breakable(() => loopBody(always, whenTrue, stmt.body));
        if (stmt.step) run(stmt.step);
        leaveLoop(always === true, whenFalse, exit);
        return;
      }
      case "DoWhile": {
        const exit = breakable(() => block(stmt.body));
        const repeats = alive;
        const { whenFalse } = testLoop(stmt.cond);
        leaveLoop(!repeats || loopConstant(stmt.cond) === true, whenFalse, exit);
        return;
      }
      case "Switch": {
        read(stmt.expr);
        const before = missing;
        if (testsCasesInOrder(stmt.cases)) {
          for (const { value, body } of stmt.cases) {
            alive = true;
            missing = before;
            if (value) read(value);
            breakable(() => block(body));
          }
          alive = true;
          missing = before; // nenhum caso é garantido, nem o contrario
          return;
        }
        const exit = breakable(() => {
          stop();
          for (const { body } of stmt.cases) {
            alive = true;
            missing = union(missing, before);
            block(body);
          }
        });
        const alwaysEnters = stmt.cases.some(({ value }) => value === null);
        alive = alive || exit.missing !== null || !alwaysEnters;
        missing = union(union(missing, exit.missing ?? nothing), alwaysEnters ? nothing : before);
        return;
      }
    }
  }

  function loopBody(always: PortugolValue | undefined, whenTrue: ReadonlySet<T>, body: Block) {
    if (always === false) refuse("O corpo deste laço nunca será executado", line);
    missing = whenTrue;
    block(body);
  }

  /** `enquanto (verdadeiro)` e `faca ... enquanto (falso)` são tratados como se a condição pudesse mudar. */
  function loopConstant(cond: Expr): PortugolValue | undefined {
    return cond.kind === "BoolLit" ? undefined : constantValue(cond);
  }

  function testLoop(cond: Expr) {
    return cond.kind === "BoolLit" ? { whenTrue: missing, whenFalse: missing } : test(cond);
  }

  block(fn.body);
  if (alive && fn.returnType !== null && fn.returnType !== "vazio") {
    refuse(`A função '${fn.name}' pode terminar sem devolver um valor`, fn.line);
  }
}

/** Valor de uma expressão só com números, caracteres e logicos escritos no código; undefined para as demais. */
function constantValue(expr: Expr): PortugolValue | undefined {
  switch (expr.kind) {
    case "NumberLit":
      return expr.isReal ? new Real(expr.value) : expr.value;
    case "CharLit":
    case "BoolLit":
      return expr.value;
    case "ToInteger": {
      const value = constantValue(expr.expr);
      return value === undefined ? undefined : toInteger(value);
    }
    case "Unary": {
      const value = constantValue(expr.expr);
      return value === undefined ? undefined : applyUnary(expr.op, value);
    }
    case "Binary": {
      if (expr.exec) return constantValue(expr.exec);
      const left = constantValue(expr.left);
      const right = constantValue(expr.right);
      if (left === undefined || right === undefined) return undefined;
      if (expr.op === "e") return left && right;
      if (expr.op === "ou") return left || right;
      try {
        return applyBinary(expr.op, left, right);
      } catch (err) {
        if (err instanceof RuntimeError) return undefined; // divisão por zero só falha ao executar
        throw err;
      }
    }
    default:
      return undefined;
  }
}
