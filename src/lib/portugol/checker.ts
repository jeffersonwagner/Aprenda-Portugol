import { isLiteral, testsCasesInOrder } from "./ast";
import type {
  ArrayInit,
  Block,
  Expr,
  FuncDecl,
  Include,
  LValue,
  Param,
  PortugolType,
  Program,
  Stmt,
  VarDecl,
  VarDeclEntry,
} from "./ast";
import { checkFlow } from "./flow";
import { BITWISE, group, PRECEDENCE } from "./grouping";
import { LIBRARIES, SORTEIA, type Library, type LibraryFunction, type LibraryParam } from "./libraries";
import { applyBinary } from "./values";

/** Erro que o Portugol Studio aponta antes de executar o programa. */
export class SemanticError extends Error {}

/** Confere o programa e anota nele o que o interpretador precisa saber. */
export function check(program: Program) {
  new Checker(program).run();
}

interface Declaration {
  what: "uma função" | "uma variável" | "um parâmetro";
  type: PortugolType;
  dims: number;
  isConst: boolean;
  /** Valor de uma constante simples, que pode dar o tamanho de um vetor. */
  constValue: Expr | null;
  /** Já recebeu valor em algum ponto anterior do código, mesmo que por um caminho que pode não executar. */
  hasValue: boolean;
  /** Onde a variável nasce no código; null para funções. */
  node: VarDeclEntry | Param | null;
}

/** Nomes que o Portugol Studio já usa para as próprias funções. */
const BUILT_IN = new Set(["escreva", "leia", "limpa", "sorteia"]);

const MAX_ARRAY_SIZE = 16777216;

class Names {
  private names = new Map<string, Declaration>();
  private parent: Names | null;
  constructor(parent: Names | null = null) {
    this.parent = parent;
  }

  declare(name: string, declaration: Declaration, line: number) {
    const previous = this.findInFunction(name);
    // Por algum motivo, o Portugol Studio deixa um parâmetro se chamar leia ou escreva
    if (previous || (BUILT_IN.has(name) && declaration.what !== "um parâmetro")) {
      throw new SemanticError(
        `O símbolo '${name}' já foi declarado como ${previous?.what ?? "uma função"} (linha ${line})`
      );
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

/** Pedaço de expressão que já está pronto para entrar numa conta. */
interface Atom {
  expr: Expr;
  /** Tipo que o valor tem ao executar: 'a' + 'b' é conferido como cadeia, mas calcula um inteiro. */
  actual: PortugolType;
  /** Valor de uma atribuição no meio da expressão (x++), que se mistura às operações seguintes. */
  assigned?: Typed;
}

/** Expressão já conferida, ainda como sequência plana, para ser reagrupada na ordem de execução. */
interface Typed {
  type: PortugolType;
  atoms: Atom[];
  ops: string[];
}

const isNumeric = (type: PortugolType) => type === "inteiro" || type === "real";

/** Quem aceita real aceita inteiro e vice-versa, com conversão; os demais tipos não se misturam. */
const accepts = (expected: PortugolType, found: PortugolType) =>
  expected === found || (isNumeric(expected) && isNumeric(found));

class Checker {
  private program: Program;
  private functions: Map<string, FuncDecl>;
  private called = new Set<string>();
  /** Bibliotecas incluídas, pelo nome e pelo apelido. */
  private libraries = new Map<string, { name: string; library: Library | null }>();
  private scope = new Names();
  /** Liga cada uso de variável à sua declaração, para a análise de fluxo. */
  private declarationOf = new Map<object, Declaration>();
  private line = 0;
  /** O Portugol Studio só compila as funções chamadas em algum lugar; as outras escapam de parte das regras. */
  private compiled = true;
  /** Dentro de `~`, de um `caso` ou de uma matriz entre chaves, onde o Portugol Studio não percebe as chamadas. */
  private callsAreMissed = false;
  /** Variáveis passadas com & onde a chamada não é percebida: precisam ser passadas também em outro lugar. */
  private missedReferences: { node: VarDeclEntry | Param; name: string; line: number }[] = [];

  constructor(program: Program) {
    this.program = program;
    this.functions = new Map(program.functions.map((fn) => [fn.name, fn]));
    collectCalls(program, this.called);
  }

  run() {
    const { functions, globals, includes } = this.program;
    for (const include of includes) this.include(include);
    for (const fn of functions) {
      this.scope.declare(
        fn.name,
        { what: "uma função", type: fn.returnType ?? "vazio", dims: 0, isConst: false, constValue: null, hasValue: true, node: null },
        fn.line
      );
    }
    const inicio = this.functions.get("inicio");
    if (!inicio) {
      throw new SemanticError("Função 'inicio' não encontrada — todo programa precisa dela.");
    }
    if (inicio.params.length > 0 || (inicio.returnType ?? "vazio") !== "vazio") {
      throw new SemanticError(`A função 'inicio' não recebe parâmetros nem devolve valor (linha ${inicio.line})`);
    }
    for (const decl of globals) this.checkVarDecl(decl, true);
    for (const fn of functions) this.checkFunction(fn);
    for (const { node, name, line } of this.missedReferences) {
      this.line = line;
      if (!node.shared) this.fail(`Faça esta chamada num comando separado: o Portugol Studio não aceita passar '${name}' direto aqui`);
    }
    for (const fn of functions) {
      if (!this.isCompiled(fn)) continue;
      checkFlow(fn, this.declarationOf, (message, line) => {
        this.line = line;
        this.fail(message);
      });
    }
  }

  private include({ library: name, alias, line }: Include) {
    this.line = line;
    const library = LIBRARIES.get(name);
    if (library === undefined) this.fail(`A biblioteca '${name}' não existe`);
    for (const key of alias === null ? [name] : [name, alias]) {
      const previous = this.libraries.get(key);
      if (previous) {
        this.fail(key === name ? `A biblioteca '${name}' já foi incluída` : `O apelido '${key}' já é da biblioteca '${previous.name}'`);
      }
      this.libraries.set(key, { name, library });
    }
  }

  private isCompiled({ name }: FuncDecl): boolean {
    return name === "inicio" || this.called.has(name);
  }

  private checkFunction(fn: FuncDecl) {
    this.compiled = this.isCompiled(fn);
    this.line = fn.line;
    this.nested(() => {
      for (const param of fn.params) {
        const { type, dims } = param;
        this.scope.declare(
          param.name,
          { what: "um parâmetro", type, dims, isConst: false, constValue: null, hasValue: true, node: param },
          fn.line
        );
      }
      this.checkBlock(fn.body, fn);
    });
    if ((fn.returnType ?? "vazio") !== "vazio" && !alwaysReturns(fn.body)) {
      throw new SemanticError(
        `A função '${fn.name}' tem caminhos que não chegam a um 'retorne': ela precisa sempre devolver um valor (linha ${fn.line})`
      );
    }
  }

  private nested(body: () => void) {
    const outer = this.scope;
    this.scope = new Names(outer);
    body();
    this.scope = outer;
  }

  private fail(message: string): never {
    throw new SemanticError(`${message} (linha ${this.line})`);
  }

  /** Recusa do compilador Java, que só olha para as funções chamadas. */
  private failIfCompiled(message: string) {
    if (this.compiled) this.fail(message);
  }

  // ── Comandos ────────────────────────────────────────────────────────

  private checkVarDecl(stmt: VarDecl, isGlobal = false) {
    for (const entry of stmt.decls) {
      const { name, dims, init, arrayInit, line } = entry;
      this.line = line;
      const sizes = dims.map((dim) => (dim === null ? null : this.arraySize(name, dim)));
      if (arrayInit) this.checkArrayInit(name, arrayInit, stmt.varType, sizes);
      if (isGlobal && dims.includes(null) && !arrayInit) {
        this.fail(`Informe o tamanho de '${name}' ou inicialize com valores entre chaves`);
      }
      const declaration: Declaration = {
        what: "uma variável",
        type: stmt.varType,
        dims: dims.length,
        isConst: stmt.isConst,
        constValue: stmt.isConst ? init : null,
        hasValue: dims.length > 0,
        node: entry,
      };
      this.scope.declare(name, declaration, line);
      if (init) {
        this.checkValue(init, stmt.varType, `a variável '${name}'`);
        if (isGlobal && !stmt.isConst && stmt.varType === "inteiro" && this.typeOf(init).type === "real") {
          this.fail(`A variável global '${name}' é do tipo inteiro e não pode começar com um valor real`);
        }
      }
      if (init) declaration.hasValue = true;
      const startsEmpty = !init && !arrayInit && (dims.length === 0 || dims.includes(null));
      if (startsEmpty && !isGlobal) this.declarationOf.set(entry, declaration);
    }
  }

  private checkBlock(block: Block, fn: FuncDecl) {
    for (const stmt of block) {
      this.line = stmt.line;
      this.checkStmt(stmt, fn);
    }
  }

  private checkStmt(stmt: Stmt, fn: FuncDecl) {
    switch (stmt.kind) {
      case "VarDecl":
        this.checkVarDecl(stmt);
        return;
      case "Assign":
        this.checkAssign(stmt.target, stmt.value);
        return;
      case "Leia":
        for (const target of stmt.targets) {
          const declaration = this.checkTarget(target);
          // O Portugol Studio permite leia() em elemento de vetor constante
          if (target.indices.length === 0) this.checkNotConst(target, declaration);
          declaration.hasValue = true;
        }
        return;
      case "Escreva":
        for (const arg of stmt.args) this.checkShown(arg);
        return;
      case "ExprStmt":
        this.typeOf(stmt.expr);
        return;
      case "Return":
        this.checkReturn(stmt.value, fn);
        return;
      case "If":
        this.checkCondition(stmt.cond, "se");
        this.nested(() => this.checkBlock(stmt.then, fn));
        this.nested(() => this.checkBlock(stmt.else ?? [], fn));
        return;
      case "While":
        this.checkCondition(stmt.cond, "enquanto");
        this.nested(() => this.checkBlock(stmt.body, fn));
        return;
      case "DoWhile":
        this.nested(() => this.checkBlock(stmt.body, fn));
        this.checkCondition(stmt.cond, "faca-enquanto");
        return;
      case "For":
        this.nested(() => {
          if (stmt.init) this.checkStmt(stmt.init, fn);
          if (stmt.cond) this.checkCondition(stmt.cond, "para");
          if (stmt.step) this.checkStmt(stmt.step, fn);
          this.nested(() => this.checkBlock(stmt.body, fn));
        });
        return;
      case "Switch":
        this.checkSwitch(stmt, fn);
        return;
    }
  }

  private checkReturn(value: Expr | null, fn: FuncDecl) {
    const expected = fn.returnType ?? "vazio";
    if (expected === "vazio") {
      if (value) this.fail(`A função '${fn.name}' não devolve valor, então 'retorne' deve vir sozinho`);
      return;
    }
    if (!value) this.fail(`A função '${fn.name}' deve devolver um valor do tipo ${expected}`);
    const { atoms, ops } = this.checkValue(value, expected, `o retorno da função '${fn.name}'`);
    if (expected !== "inteiro" || this.typeOf(value).type !== "real") return;

    // A conversão para inteiro só alcança o primeiro valor da conta: x * 3 vira inteiro(x) * 3
    const [first, ...rest] = atoms;
    if (first.assigned) this.failIfCompiled(STEP_INSIDE_EXPRESSION);
    if (rest.length === 0) return; // o interpretador já converte o valor devolvido
    const converted: Atom = { expr: { kind: "ToInteger", expr: first.expr }, actual: "inteiro" };
    const { expr, actual } = this.assemble({ type: expected, atoms: [converted, ...rest], ops });
    if (actual !== "inteiro") {
      this.failIfCompiled(`A função '${fn.name}' devolve inteiro: coloque entre parênteses a conta com real`);
    }
    if (value.kind === "Binary") value.exec = expr;
  }

  private checkCondition(cond: Expr, command: string) {
    const { type, actual } = this.typeOf(cond);
    if (type !== "logico") {
      this.fail(`O comando '${command}' espera uma condição do tipo logico, mas recebeu ${type}`);
    }
    if (actual !== "logico") this.failIfCompiled(MIXED_COMPARISON);
  }

  private checkSwitch({ expr, cases }: Extract<Stmt, { kind: "Switch" }>, fn: FuncDecl) {
    const { type } = this.typeOf(expr);
    if (type !== "inteiro" && type !== "caracter") {
      this.fail(`O comando 'escolha' só funciona com inteiro ou caracter, mas recebeu ${type}`);
    }
    const inOrder = testsCasesInOrder(cases);
    if (inOrder && expr.kind === "AssignExpr") {
      this.failIfCompiled("O comando 'escolha' não aceita ++ ou -- quando um dos casos é uma expressão");
    }

    if (inOrder) this.checkComparable(expr);

    const seen = new Set<unknown>();
    const declaredBefore = new Set<string>();
    for (const { value, body } of cases) {
      if (value) {
        const found = this.withMissedCalls(() => this.typeOf(value).type);
        if (inOrder) this.checkComparable(value);
        if (found !== type) this.fail(`Este 'caso' deveria ser do tipo ${type}, mas é do tipo ${found}`);
      }
      this.nested(() => this.checkBlock(body, fn));
      if (inOrder) {
        if (body.some((stmt) => stmt.kind !== "Break" && containsBreak(stmt))) {
          this.failIfCompiled(
            "Quando um dos casos é uma expressão, 'pare' só pode ficar direto no 'caso', e não dentro de outro comando"
          );
        }
        continue;
      }
      const key = value && isLiteral(value) && "value" in value ? value.value : null;
      if (seen.has(key)) {
        this.failIfCompiled(key === null ? "O comando 'escolha' só pode ter um 'caso contrario'" : `O 'caso ${key}' aparece mais de uma vez`);
      }
      seen.add(key);
      // Os casos viram um bloco só: uma variável de um caso vale como já declarada nos seguintes
      const repeated = [...declaredNames(body, true)].find((name) => declaredBefore.has(name));
      if (repeated) this.failIfCompiled(`O símbolo '${repeated}' já foi declarado em outro 'caso'`);
      for (const name of declaredNames(body, false)) declaredBefore.add(name);
    }
  }

  /** O `escolha` com expressões vira `valor == caso`, sem parênteses: um &, | ou ^ solto se mistura à comparação. */
  private checkComparable(expr: Expr) {
    const loose = looseOperator(expr);
    if (loose) this.failIfCompiled(`Neste 'escolha', coloque entre parênteses a conta com '${loose}'`);
  }

  // ── Vetores e matrizes ──────────────────────────────────────────────

  /** Tamanho de uma dimensão: um inteiro positivo, uma constante ou uma conta só entre eles. */
  private arraySize(name: string, dim: Expr): number {
    const refuse = () =>
      this.fail(`O tamanho de '${name}' deve ser um valor ou uma constante do tipo inteiro e positivo`);
    /** Na conta, o Portugol Studio confere com os lados trocados; por isso recusa v[5 - 2] e aceita v[2 - 5]. */
    const checked = (expr: Expr): number => {
      if (expr.kind === "NumberLit" && !expr.isReal) return expr.value;
      if (expr.kind === "Var" && expr.indices.length === 0 && !expr.library) {
        const declaration = this.find(expr.name);
        if (declaration.constValue && declaration.type === "inteiro") return checked(declaration.constValue);
      }
      if (expr.kind === "Unary" && expr.op === "~") return ~checked(expr.expr);
      if (expr.kind === "Binary") {
        const right = checked(expr.left);
        const left = checked(expr.right);
        if ((expr.op === "/" || expr.op === "%") && right === 0) return refuse();
        const value = applyBinary(expr.op, left, right);
        if (typeof value === "number") return value;
      }
      return refuse();
    };
    if (dim.kind === "Unary") refuse();
    const size = checked(dim);
    if (!(size > 0)) {
      if (dim.kind !== "Binary") refuse();
      this.fail(
        `O Portugol Studio não aceita esta conta no tamanho de '${name}': use um número ou uma constante`
      );
    }
    if (size > MAX_ARRAY_SIZE) this.fail(`O tamanho de '${name}' passa do máximo, que é ${MAX_ARRAY_SIZE}`);
    this.typeOf(dim);
    return size;
  }

  private checkArrayInit(name: string, init: ArrayInit, type: PortugolType, sizes: (number | null)[]) {
    const checkItems = (items: Expr[], size: number | null, target: string) => {
      if (size !== null && items.length !== size) {
        this.fail(`A inicialização ${target} deve possuir ${quantity(size, "elemento")}, mas possui ${items.length}`);
      }
      for (const item of items) {
        const found = this.typeOf(item);
        // Aqui o Portugol Studio não converte: um vetor real exige {1.0, 2.0}, não {1, 2}
        if (found.type !== type || found.actual !== type) {
          const message = `Tipos incompatíveis na inicialização de '${name}': esperava valores do tipo ${type}, mas encontrei ${found.type}`;
          if (items.every((other) => accepts(type, this.typeOf(other).type))) this.failIfCompiled(message);
          else this.fail(message);
        }
      }
    };

    if (init.kind === "Vetor") {
      checkItems(init.items, sizes[0], `do vetor '${name}'`);
      return;
    }
    const { rows } = init;
    const [rowCount, columnCount] = sizes;
    if (rowCount !== null && rows.length !== rowCount) {
      this.fail(
        `A inicialização da matriz '${name}' deve possuir ${quantity(rowCount, "linha")}, mas possui ${rows.length}`
      );
    }
    this.withMissedCalls(() =>
      rows.forEach((row, i) => checkItems(row, columnCount, `da linha ${i} da matriz '${name}'`))
    );
  }

  private withMissedCalls<T>(body: () => T): T {
    const outer = this.callsAreMissed;
    this.callsAreMissed = true;
    const result = body();
    this.callsAreMissed = outer;
    return result;
  }

  // ── Variáveis ───────────────────────────────────────────────────────

  private find(name: string): Declaration {
    const declaration = this.scope.find(name);
    if (!declaration) this.fail(`Variável '${name}' não foi declarada`);
    if (declaration.what === "uma função") this.fail(`'${name}' é uma função e não pode ser usada como variável`);
    return declaration;
  }

  private findForReading(expr: Extract<Expr, { kind: "Var" }>): Declaration {
    const declaration = this.find(expr.name);
    if (!declaration.hasValue) {
      this.fail(`A variável '${expr.name}' não foi inicializada: dê um valor a ela antes de usá-la`);
    }
    this.declarationOf.set(expr, declaration);
    return declaration;
  }

  /** Confere se o nome é usado com a quantidade certa de índices, todos inteiros. */
  private checkIndices(name: string, indices: Expr[], { dims }: Declaration) {
    if (indices.length !== dims) {
      const shape = ["uma variável", "um vetor", "uma matriz"];
      this.fail(`'${name}' é ${shape[dims]}, mas está sendo usada como ${shape[indices.length] ?? "algo com mais índices"}`);
    }
    for (const index of indices) {
      const { type, actual } = this.typeOf(index);
      if (type !== "inteiro" || actual !== "inteiro") {
        this.fail(`O índice de '${name}' deve ser do tipo inteiro, mas é do tipo ${type}`);
      }
    }
  }

  private checkTarget(target: LValue): Declaration {
    const declaration = this.find(target.name);
    this.checkIndices(target.name, target.indices, declaration);
    this.declarationOf.set(target, declaration);
    return declaration;
  }

  private checkNotConst(target: LValue, { isConst }: Declaration) {
    if (isConst) this.fail(`'${target.name}' é uma constante e não pode ter seu valor alterado`);
  }

  private checkAssign(target: LValue, value: Expr): Typed {
    const declaration = this.checkTarget(target);
    this.checkNotConst(target, declaration);
    const typed = this.checkValue(value, declaration.type, `'${target.name}'`);
    declaration.hasValue = true;
    return typed;
  }

  // ── Tipos das expressões ────────────────────────────────────────────

  /** Confere um valor que será guardado em algo do tipo `expected`. */
  private checkValue(expr: Expr, expected: PortugolType, where: string): Typed {
    const { type, actual, typed } = this.typeOf(expr);
    if (!accepts(expected, type)) {
      this.fail(`Tipos incompatíveis: ${where} é do tipo ${expected}, mas o valor é do tipo ${type}`);
    }
    if (!accepts(expected, actual)) {
      this.failIfCompiled(type === "cadeia" ? SUM_OF_CHARACTERS : MIXED_COMPARISON);
    }
    return typed;
  }

  /** Confere um valor que só será mostrado: serve qualquer tipo. */
  private checkShown(expr: Expr) {
    if (this.typeOf(expr).type === "vazio") {
      this.fail("Esta função não devolve valor, então não há o que escrever");
    }
  }

  /** Tipo de uma expressão completa. Anota em `exec` a ordem em que ela é calculada. */
  private typeOf(expr: Expr): { type: PortugolType; actual: PortugolType; typed: Typed } {
    const typed = this.analyze(expr);
    const atom = this.assemble(typed);
    if (expr.kind === "Binary" && atom.expr !== expr) expr.exec = atom.expr;
    return { type: typed.type, actual: atom.actual, typed };
  }

  private analyze(expr: Expr): Typed {
    const single = (type: PortugolType, actual = type): Typed => ({ type, atoms: [{ expr, actual }], ops: [] });
    switch (expr.kind) {
      case "NumberLit":
        return single(expr.isReal ? "real" : "inteiro");
      case "StringLit":
        return single("cadeia");
      case "CharLit":
        return single("caracter");
      case "BoolLit":
        return single("logico");
      case "ToInteger":
        return single("inteiro");
      case "Var": {
        if (expr.library) return single(this.checkLibraryConstant(expr));
        const declaration = this.findForReading(expr);
        this.checkIndices(expr.name, expr.indices, declaration);
        return single(declaration.type);
      }
      case "Call":
        return single(this.checkCall(expr));
      case "AssignExpr": {
        const assigned = this.checkAssign(expr.target, expr.value);
        const { type } = this.find(expr.target.name);
        return { type, atoms: [{ expr, actual: type, assigned }], ops: [] };
      }
      case "Unary": {
        if (expr.op === "~") {
          const { type } = this.withMissedCalls(() => this.typeOf(expr.expr));
          if (type !== "inteiro") this.fail(`'~' espera um inteiro, mas recebeu ${type}`);
          if (expr.expr.kind === "AssignExpr") this.failIfCompiled(STEP_INSIDE_EXPRESSION);
          return single(type);
        }
        const { type, actual } = this.typeOf(expr.expr);
        if (expr.op === "nao" ? type !== "logico" : !isNumeric(type)) {
          const operation = expr.op === "nao" ? "'nao' espera um logico" : "O sinal de menos espera inteiro ou real";
          this.fail(`${operation}, mas recebeu ${type}`);
        }
        if (expr.expr.kind === "AssignExpr") this.failIfCompiled(STEP_INSIDE_EXPRESSION);
        return single(type, actual);
      }
      case "Binary": {
        const typed = this.analyzeBinary(expr.op, this.analyze(expr.left), this.analyze(expr.right));
        if (!expr.parens) return typed;
        const atom = this.assemble(typed);
        expr.exec = atom.expr;
        return single(typed.type, atom.actual);
      }
    }
  }

  // ── Bibliotecas ─────────────────────────────────────────────────────

  /** Biblioteca usada em `expr`, que passa a guardar o nome dela no lugar do apelido. */
  private findLibrary(expr: { name: string; library?: string }): { name: string; library: Library } {
    const key = expr.library ?? "";
    const found = this.libraries.get(key);
    if (!found) this.fail(`A biblioteca '${key}' não foi incluída no programa`);
    const { name, library } = found;
    if (!library) this.fail(`A biblioteca '${name}' ainda não está disponível aqui; use-a no Portugol Studio`);
    if (this.scope.find(name)) this.failIfCompiled(`'${name}' é o nome de uma biblioteca: escolha outro nome para a variável`);
    expr.library = name;
    return { name, library };
  }

  private checkLibraryConstant(expr: Extract<Expr, { kind: "Var" }>): PortugolType {
    const { name, library } = this.findLibrary(expr);
    if (!Object.hasOwn(library.constants, expr.name)) {
      this.fail(`A constante '${expr.name}' não existe na biblioteca '${name}'`);
    }
    return library.constants[expr.name].type;
  }

  private checkLibraryCall(expr: Extract<Expr, { kind: "Call" }>): PortugolType {
    const key = expr.library;
    const { name, library } = this.findLibrary(expr);
    if (!Object.hasOwn(library.functions, expr.name)) {
      this.fail(`A função '${expr.name}' não existe na biblioteca '${name}'`);
    }
    if (this.callsAreMissed && key !== name) {
      this.failIfCompiled(`Guarde o valor de '${key}.${expr.name}' numa variável: o Portugol Studio não aceita a chamada direto aqui`);
    }
    return this.checkLibraryArguments(expr, library.functions[expr.name]);
  }

  private checkLibraryArguments({ name, args }: { name: string; args: Expr[] }, fn: LibraryFunction): PortugolType {
    this.checkArgumentCount(name, fn.params.length, args.length);
    fn.params.forEach((param, i) => this.checkLibraryArgument(name, param, args[i]));
    return fn.returnType;
  }

  private checkLibraryArgument(name: string, { name: paramName, type, dims, strict }: LibraryParam, arg: Expr) {
    const what = `O parâmetro '${paramName}' da função '${name}'`;
    if (dims > 0) {
      const variable = arg.kind === "Var" && arg.indices.length === 0 && !arg.library ? this.findForReading(arg) : null;
      if (variable?.dims !== dims || variable.isConst) {
        this.fail(`${what} espera ${dims === 1 ? "um vetor" : "uma matriz"} que não seja constante`);
      }
    } else if (type) {
      this.checkValue(arg, type, what);
      if (strict && this.typeOf(arg).type !== type) this.fail(`${what} é do tipo ${type} e não aceita real`);
    }
  }

  private checkArgumentCount(name: string, expected: number, found: number) {
    if (found !== expected) {
      this.fail(`A função '${name}' espera ${quantity(expected, "parâmetro")}, mas recebeu ${found}`);
    }
  }

  private checkCall(expr: Extract<Expr, { kind: "Call" }>): PortugolType {
    if (expr.library) return this.checkLibraryCall(expr);
    const { name, args } = expr;
    if (name === "sorteia") return this.checkLibraryArguments(expr, SORTEIA);
    const declaration = this.scope.find(name);
    const fn = this.functions.get(name);
    if (!declaration || !fn) {
      this.fail(declaration ? `'${name}' é uma variável e não pode ser chamada como função` : `Função '${name}' não foi declarada`);
    }
    if (declaration.what !== "uma função") this.fail(`'${name}' é uma variável e não pode ser chamada como função`);

    if (this.callsAreMissed && !this.called.has(name)) {
      this.failIfCompiled(`Guarde o valor de '${name}' numa variável: o Portugol Studio não aceita a chamada direto aqui`);
    }
    this.checkArgumentCount(name, fn.params.length, args.length);
    fn.params.forEach((param, i) => this.checkArgument(fn, param, args[i]));
    return fn.returnType ?? "vazio";
  }

  private checkArgument(fn: FuncDecl, param: Param, arg: Expr) {
    const what = `O parâmetro '${param.name}' da função '${fn.name}'`;
    const shape = ["um valor", "um vetor", "uma matriz"];
    const variable = arg.kind === "Var" && arg.indices.length === 0 && !arg.library ? this.findForReading(arg) : null;
    const byReference = param.byRef && param.dims === 0;
    if (byReference && (!variable || variable.isConst)) {
      this.fail(
        `${what} espera uma referência: passe uma variável, e não um valor, expressão, constante ou elemento de vetor`
      );
    }
    if (param.dims !== (variable?.dims ?? 0)) {
      const found = variable ? `'${(arg as { name: string }).name}' é ${shape[variable.dims]}` : "recebeu um valor";
      this.fail(`${what} espera ${shape[param.dims]}, mas ${found}`);
    }
    if (!variable || (variable.dims === 0 && !byReference)) {
      this.checkValue(arg, param.type, what);
      return;
    }
    // Aqui não há conversão: quem chama e a função usam a mesma variável
    if (variable.type !== param.type) {
      const message = `${what} espera uma variável do tipo ${param.type}, mas '${(arg as { name: string }).name}' é do tipo ${variable.type}`;
      if (accepts(param.type, variable.type)) this.failIfCompiled(message);
      else this.fail(message);
    }
    if (variable.dims === 0 && variable.node && !("byRef" in variable.node && variable.node.byRef)) {
      if (!this.callsAreMissed) variable.node.shared = true;
      else if (this.compiled) {
        this.missedReferences.push({ node: variable.node, name: (arg as { name: string }).name, line: this.line });
      }
    }
  }

  private analyzeBinary(op: string, left: Typed, right: Typed): Typed {
    const type = resultType(op, left.type, right.type);
    if (!type) this.fail(mismatch(op, left.type, right.type));

    const isText = (side: Typed) => side.type === "cadeia" && this.assemble(side).actual === "cadeia";
    if (op === "+" && isText(left) !== isText(right)) {
      // Uma cadeia com outro tipo: cada lado é calculado à parte antes de juntar
      const expr: Expr = { kind: "Binary", op, left: this.assemble(left).expr, right: this.assemble(right).expr };
      return { type, atoms: [{ expr, actual: "cadeia" }], ops: [] };
    }
    if ((op === "==" || op === "!=") && isText(left) && isText(right)) {
      // A comparação de cadeias só alcança o último pedaço do lado esquerdo: s + t == "ab" vira s + (t == "ab")
      const before = left.atoms.slice(0, -1);
      if (op === "!=" && before.length > 0) this.failIfCompiled(MIXED_COMPARISON);
      const expr: Expr = { kind: "Binary", op, left: left.atoms[before.length].expr, right: this.assemble(right).expr };
      return { type, atoms: [...before, { expr, actual: "logico" }], ops: left.ops };
    }
    return { type, atoms: [...left.atoms, ...right.atoms], ops: [...left.ops, op, ...right.ops] };
  }

  /** Reagrupa a sequência na ordem de execução e descobre o tipo que o valor realmente terá. */
  private assemble({ atoms, ops }: Typed): Atom {
    if (ops.length === 0) return atoms[0];
    const [first, ...rest] = atoms;
    if (rest.some(({ expr }) => expr.kind === "AssignExpr")) this.failIfCompiled(STEP_INSIDE_EXPRESSION);
    if (first.assigned && first.expr.kind === "AssignExpr") {
      // y = x++ + 1 é calculado como y = (x = x + 1 + 1)
      const { assigned, expr } = first;
      const value = this.assemble({
        type: assigned.type,
        atoms: [...assigned.atoms, ...rest],
        ops: [...assigned.ops, ...ops],
      });
      if (value.actual !== first.actual && !(first.actual === "real" && value.actual === "inteiro")) {
        this.failIfCompiled(STEP_INSIDE_EXPRESSION);
      }
      return { expr: { kind: "AssignExpr", target: expr.target, value: value.expr }, actual: first.actual };
    }
    return group(atoms, ops, PRECEDENCE, (op, left, right) => this.join(op, left, right));
  }

  private join(op: string, left: Atom, right: Atom): Atom {
    const types = [left.actual, right.actual];
    const binary = (actual: PortugolType, l = left.expr, r = right.expr): Atom => ({
      expr: { kind: "Binary", op, left: l, right: r },
      actual,
    });
    if (op === "+" && types.includes("cadeia")) return binary("cadeia");
    if (op === "e" || op === "ou" || ((op === "==" || op === "!=") && left.actual === right.actual)) {
      if ((op === "e" || op === "ou") && types.some((type) => type !== "logico")) this.failIfCompiled(MIXED_COMPARISON);
      return binary("logico");
    }
    if (types.some((type) => type === "logico" || type === "cadeia")) {
      this.failIfCompiled(op === "+" ? "Não é possível somar valores do tipo logico" : MIXED_COMPARISON);
    }
    if (BITWISE.includes(op)) {
      if (types.includes("real")) this.failIfCompiled(`Coloque entre parênteses a conta com '${op}', que só funciona entre inteiros`);
      return binary("inteiro");
    }
    const number = ({ expr, actual }: Atom): Expr => (actual === "caracter" ? { kind: "ToInteger", expr } : expr);
    const actual = PRECEDENCE[op] <= PRECEDENCE["<"] ? "logico" : types.includes("real") ? "real" : "inteiro";
    return binary(actual, number(left), number(right));
  }
}

const SUM_OF_CHARACTERS =
  "Somar dois caracteres calcula um número, e não uma cadeia: comece com uma cadeia, como \"\" + 'a' + 'b'";
const MIXED_COMPARISON = "Coloque entre parênteses a soma que aparece antes da comparação, como (a + b) == c";
const STEP_INSIDE_EXPRESSION =
  "O Portugol Studio não aceita ++, -- ou atribuição no meio desta expressão: use um comando separado";

/** Tipo do resultado de uma operação, ou null se os tipos não combinam. */
function resultType(op: string, left: PortugolType, right: PortugolType): PortugolType | null {
  const numeric = isNumeric(left) && isNumeric(right);
  switch (op) {
    case "+":
      if (left === "vazio" || right === "vazio") return null;
      if (left === "cadeia" || right === "cadeia") return "cadeia";
      if (left === "caracter" && right === "caracter") return "cadeia";
      if (left === "logico" && right === "logico") return "logico";
      break;
    case "%":
    case "&":
    case "|":
    case "^":
    case "<<":
    case ">>":
      return left === "inteiro" && right === "inteiro" ? "inteiro" : null;
    case "e":
    case "ou":
      return left === "logico" && right === "logico" ? "logico" : null;
    case "==":
    case "!=":
      return numeric || (left === right && left !== "vazio") ? "logico" : null;
    case "<":
    case "<=":
    case ">":
    case ">=":
      return numeric || (left === "caracter" && right === "caracter") ? "logico" : null;
  }
  if (!numeric) return null;
  return left === "real" || right === "real" ? "real" : "inteiro";
}

const ACTIONS: Record<string, string> = {
  "+": "somar",
  "-": "subtrair",
  "*": "multiplicar",
  "/": "dividir",
  "%": "calcular o resto da divisão entre",
  e: "usar 'e' entre",
  ou: "usar 'ou' entre",
  ...Object.fromEntries(BITWISE.map((op) => [op, `usar '${op}' entre`])),
};

function mismatch(op: string, left: PortugolType, right: PortugolType): string {
  const hint =
    resultType(op, "real", "real") === null && isNumeric(left) && isNumeric(right)
      ? `: o ${op} só funciona entre inteiros`
      : ". Se a expressão mistura operadores, separe as partes com parênteses";
  return `Tipos incompatíveis: não é possível ${ACTIONS[op] ?? "comparar"} ${left} e ${right}${hint}`;
}

/** Primeiro operador fora de parênteses que é calculado depois de uma comparação. */
function looseOperator(expr: Expr): string | null {
  if (expr.kind !== "Binary" || expr.parens) return null;
  if (PRECEDENCE[expr.op] < PRECEDENCE["=="]) return expr.op;
  return looseOperator(expr.left) ?? looseOperator(expr.right);
}

/** Há um `retorne` em todos os caminhos? Laços não contam, porque podem não executar. */
function alwaysReturns(block: Block): boolean {
  return block.some((stmt) => {
    if (stmt.kind === "Return") return true;
    if (stmt.kind === "If") return stmt.else !== null && alwaysReturns(stmt.then) && alwaysReturns(stmt.else);
    if (stmt.kind !== "Switch") return false;
    return stmt.cases.at(-1)?.value === null && stmt.cases.every(({ body }) => alwaysReturns(body));
  });
}

/** Blocos diretamente dentro de um comando. */
function innerBlocks(stmt: Stmt): Block[] {
  switch (stmt.kind) {
    case "If":
      return [stmt.then, stmt.else ?? []];
    case "While":
    case "DoWhile":
      return [stmt.body];
    case "For":
      return [stmt.init ? [stmt.init] : [], stmt.body];
    case "Switch":
      return stmt.cases.map(({ body }) => body);
    default:
      return [];
  }
}

function containsBreak(stmt: Stmt): boolean {
  return stmt.kind === "Break" || innerBlocks(stmt).some((block) => block.some(containsBreak));
}

function declaredNames(block: Block, deep: boolean): Set<string> {
  const names = new Set<string>();
  for (const stmt of block) {
    if (stmt.kind === "VarDecl") for (const { name } of stmt.decls) names.add(name);
    if (deep) for (const inner of innerBlocks(stmt)) for (const name of declaredNames(inner, true)) names.add(name);
  }
  return names;
}

/** Nomes das funções chamadas no programa, menos onde o Portugol Studio não percebe a chamada. */
function collectCalls(node: unknown, called: Set<string>) {
  if (typeof node !== "object" || node === null) return;
  if ("kind" in node) {
    if (node.kind === "Unary" && "op" in node && node.op === "~") return;
    if (node.kind === "Call" && "name" in node && !("library" in node)) called.add(String(node.name));
    if (node.kind === "Matriz") return;
    if (node.kind === "Switch") {
      const { expr, cases } = node as Extract<Stmt, { kind: "Switch" }>;
      collectCalls([expr, ...cases.map(({ body }) => body)], called);
      return;
    }
  }
  for (const child of Object.values(node)) collectCalls(child, called);
}

function quantity(n: number, noun: string): string {
  return `${n} ${noun}${n === 1 ? "" : "s"}`;
}
