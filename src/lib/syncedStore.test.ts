import { beforeEach, describe, expect, it } from "vitest";
import type { FlashcardsState, ProgressState } from "../types";
import { flashcardsStore, progressStore } from "./progressSync";
import { SyncedStore, type Cloud, type LocalStorageLike } from "./syncedStore";

class MemoryStorage implements LocalStorageLike {
  data = new Map<string, string>();
  full = false;
  getItem(key: string) {
    return this.data.get(key) ?? null;
  }
  setItem(key: string, value: string) {
    if (this.full) throw new Error("QuotaExceededError");
    this.data.set(key, value);
  }
  removeItem(key: string) {
    this.data.delete(key);
  }
}

/** Nuvem em memória: cada linha pertence a um usuário, e dá para simular queda e lentidão. */
class FakeCloud implements Cloud {
  rows = new Map<string, Record<string, unknown>>();
  offline = false;
  upserts = 0;
  /** Quando definido, as leituras esperam até a promessa resolver. */
  gate: Promise<void> | null = null;

  async fetchRow(table: string, userId: string) {
    if (this.gate) await this.gate;
    if (this.offline) throw new Error("sem conexão");
    const row = this.rows.get(`${table}:${userId}`);
    return row ? structuredClone(row) : null;
  }
  async upsertRow(table: string, userId: string, data: Record<string, unknown>) {
    if (this.offline) throw new Error("sem conexão");
    this.upserts++;
    this.rows.set(`${table}:${userId}`, structuredClone(data));
  }
}

const done = { completed: true, stars: 3, bestScore: 1 } as const;

function progress(xp: number, lessons: string[], streak = 0, lastActiveDate: string | null = null): ProgressState {
  return { xp, streak, bestStreak: streak, lastActiveDate, lessonProgress: Object.fromEntries(lessons.map((id) => [id, done])) };
}

let storage: MemoryStorage;
let cloud: FakeCloud;

beforeEach(() => {
  storage = new MemoryStorage();
  cloud = new FakeCloud();
});

const newProgress = () => new SyncedStore(progressStore, storage, cloud);
const newFlashcards = () => new SyncedStore(flashcardsStore, storage, cloud);
const cloudLessons = (user: string) =>
  Object.keys((cloud.rows.get(`lesson_progress:${user}`)?.lesson_progress as object | undefined) ?? {}).sort();
const localLessons = (store: { getState(): ProgressState }) => Object.keys(store.getState().lessonProgress).sort();
const seedCloud = (user: string, state: ProgressState) =>
  cloud.rows.set(`lesson_progress:${user}`, progressStore.toRow(state));

describe("entrar na conta", () => {
  it("traz o progresso da nuvem sem apagar nada dela", async () => {
    seedCloud("ana", progress(500, ["a", "b", "c"]));
    const store = newProgress();
    store.setUser("ana");
    await store.settled();
    expect(store.getState().xp).toBe(500);
    expect(cloudLessons("ana")).toEqual(["a", "b", "c"]);
  });

  it("não grava o progresso local antes de ler a nuvem", async () => {
    seedCloud("ana", progress(500, ["a", "b"]));
    let abrir = () => {};
    cloud.gate = new Promise((resolve) => (abrir = resolve));
    const store = newProgress();
    store.setUser("ana");
    store.update((s) => ({ ...s, xp: s.xp + 10 }));
    await Promise.resolve();
    expect(cloud.upserts).toBe(0);
    abrir();
    await store.settled();
    expect(cloudLessons("ana")).toEqual(["a", "b"]);
  });

  it("junta o progresso de visitante com o da conta", async () => {
    seedCloud("ana", progress(100, ["a"]));
    const store = newProgress();
    store.update(() => progress(40, ["b"]));
    store.setUser("ana");
    await store.settled();
    expect(localLessons(store)).toEqual(["a", "b"]);
    expect(cloudLessons("ana")).toEqual(["a", "b"]);
  });

  it("cria a linha na nuvem no primeiro acesso", async () => {
    const store = newProgress();
    store.update(() => progress(40, ["a"]));
    store.setUser("ana");
    await store.settled();
    expect(cloudLessons("ana")).toEqual(["a"]);
  });

  it("não regrava quando a nuvem já está igual", async () => {
    seedCloud("ana", progress(100, ["a"]));
    const store = newProgress();
    store.setUser("ana");
    await store.settled();
    expect(cloud.upserts).toBe(0);
  });
});

describe("falhas de rede", () => {
  it("falha na leitura não sobrescreve a nuvem", async () => {
    seedCloud("ana", progress(500, ["a", "b"]));
    const store = newProgress();
    store.update(() => progress(10, ["z"]));
    cloud.offline = true;
    store.setUser("ana");
    await store.settled();
    cloud.offline = false;
    expect(cloudLessons("ana")).toEqual(["a", "b"]);
    await store.sync();
    expect(cloudLessons("ana")).toEqual(["a", "b", "z"]);
  });

  it("o que foi feito sem conexão sobrevive a recarregar a página e sobe depois", async () => {
    const store = newProgress();
    store.setUser("ana");
    await store.settled();
    cloud.offline = true;
    store.update(() => progress(20, ["a"]));
    await store.settled();
    cloud.offline = false;

    const depoisDeRecarregar = newProgress();
    depoisDeRecarregar.setUser("ana");
    await depoisDeRecarregar.settled();
    expect(cloudLessons("ana")).toEqual(["a"]);
  });
});

describe("mais de um aparelho", () => {
  it("salvar num aparelho não apaga o que o outro salvou", async () => {
    const pc = newProgress();
    pc.setUser("ana");
    await pc.settled();
    seedCloud("ana", progress(50, ["feita-no-celular"])); // o celular salvou enquanto o PC estava aberto
    pc.update((s) => ({ ...s, lessonProgress: { ...s.lessonProgress, "feita-no-pc": done } }));
    await pc.settled();
    expect(cloudLessons("ana")).toEqual(["feita-no-celular", "feita-no-pc"]);
    expect(localLessons(pc)).toEqual(["feita-no-celular", "feita-no-pc"]);
  });
});

describe("sair e trocar de conta no mesmo navegador", () => {
  it("o progresso de uma conta não passa para a próxima", async () => {
    const store = newProgress();
    store.setUser("ana");
    store.update(() => progress(300, ["a"]));
    await store.settled();
    store.setUser(null);
    expect(store.getState()).toEqual(progressStore.empty);
    store.setUser("bia");
    await store.settled();
    expect(cloudLessons("bia")).toEqual([]);
    expect(store.getState().xp).toBe(0);
  });

  it("o progresso de visitante entra só na primeira conta", async () => {
    const store = newProgress();
    store.update(() => progress(40, ["a"]));
    store.setUser("ana");
    await store.settled();
    store.setUser(null);
    store.setUser("bia");
    await store.settled();
    expect(cloudLessons("ana")).toEqual(["a"]);
    expect(cloudLessons("bia")).toEqual([]);
  });

  it("trocar de conta no meio de uma leitura não mistura os dados", async () => {
    seedCloud("ana", progress(500, ["a"]));
    let abrir = () => {};
    cloud.gate = new Promise((resolve) => (abrir = resolve));
    const store = newProgress();
    store.setUser("ana");
    store.setUser("bia");
    abrir();
    await store.settled();
    expect(localLessons(store)).toEqual([]);
    expect(cloudLessons("bia")).toEqual([]);
    expect(cloudLessons("ana")).toEqual(["a"]);
  });

  it("se o navegador não consegue salvar a cópia da conta, o progresso de visitante não é apagado", async () => {
    const store = newProgress();
    store.update(() => progress(40, ["a"]));
    storage.full = true;
    cloud.offline = true;
    store.setUser("ana");
    await store.settled();
    expect(localLessons(newProgress())).toEqual(["a"]);
  });
});

describe("modo visitante", () => {
  it("salva no navegador e não fala com a nuvem", async () => {
    const store = newProgress();
    store.update(() => progress(40, ["a"]));
    await store.settled();
    expect(newProgress().getState().xp).toBe(40);
    expect(cloud.rows.size).toBe(0);
  });

  it("aproveita o progresso salvo pela versão anterior do app", () => {
    storage.setItem("aprenda-portugol:progress", JSON.stringify(progress(70, ["a"], 2, "2026-12-01")));
    expect(newProgress().getState()).toEqual(progress(70, ["a"], 2, "2026-12-01"));
  });

  it("começa do zero se o conteúdo salvo estiver corrompido", () => {
    storage.setItem("aprenda-portugol:progress", "{quebrado");
    expect(newProgress().getState()).toEqual(progressStore.empty);
  });

  it("avisa quem está observando", () => {
    const store = newProgress();
    let avisos = 0;
    const parar = store.subscribe(() => avisos++);
    store.update(() => progress(1, []));
    parar();
    store.update(() => progress(2, []));
    expect(avisos).toBe(1);
  });
});

describe("como o progresso da trilha é juntado", () => {
  const merge = (a: ProgressState, b: ProgressState) => progressStore.merge(a, b, null);

  it("fica com o melhor resultado de cada lição", () => {
    const a = { ...progress(10, []), lessonProgress: { x: { completed: false, stars: 1, bestScore: 0.9 } as const } };
    const b = { ...progress(30, []), lessonProgress: { x: { completed: true, stars: 2, bestScore: 0.5 } as const } };
    expect(merge(a, b)).toMatchObject({ xp: 30, lessonProgress: { x: { completed: true, stars: 2, bestScore: 0.9 } } });
  });

  it.each([
    ["mesmo dia: vale a maior", [1, "2026-12-28"], [7, "2026-12-28"], [7, "2026-12-28"]],
    ["dias seguidos: continua a contagem", [1, "2026-12-28"], [7, "2026-12-27"], [8, "2026-12-28"]],
    ["houve intervalo: vale a mais recente", [1, "2026-12-28"], [7, "2026-12-20"], [1, "2026-12-28"]],
    ["um lado vazio", [0, null], [7, "2026-12-27"], [7, "2026-12-27"]],
  ] as const)("sequência de dias, %s", (_nome, [sa, da], [sb, db], [streak, lastActiveDate]) => {
    expect(merge(progress(0, [], sa, da), progress(0, [], sb, db))).toMatchObject({ streak, lastActiveDate });
    expect(merge(progress(0, [], sb, db), progress(0, [], sa, da))).toMatchObject({ streak, lastActiveDate });
  });
});

describe("como os flashcards são juntados", () => {
  const cards = (results: FlashcardsState["results"], totalScore = 0): FlashcardsState => ({ results, totalScore });
  const row = (user: string) => cloud.rows.get(`flashcards_progress:${user}`);

  it("no login, acertos vencem erros e a maior pontuação fica", async () => {
    cloud.rows.set("flashcards_progress:ana", flashcardsStore.toRow(cards({ a: "correct", b: "wrong" }, 30)));
    const store = newFlashcards();
    store.update(() => cards({ a: "wrong", b: "correct" }, 10));
    store.setUser("ana");
    await store.settled();
    expect(row("ana")).toEqual({ results: { a: "correct", b: "correct" }, total_score: 30 });
  });

  it("já conectado, marcar um card dominado como errado continua valendo", async () => {
    cloud.rows.set("flashcards_progress:ana", flashcardsStore.toRow(cards({ a: "correct" }, 30)));
    const store = newFlashcards();
    store.setUser("ana");
    await store.settled();
    store.update((s) => ({ ...s, results: { ...s.results, a: "wrong" } }));
    await store.settled();
    expect(store.getState().results.a).toBe("wrong");
    expect(row("ana")?.results).toEqual({ a: "wrong" });
  });
});

describe("situação da sincronização", () => {
  it("sem conta não há o que sincronizar", async () => {
    const store = newProgress();
    store.update(() => progress(40, ["a"]));
    await store.settled();
    expect(store.getStatus()).toBe("off");
  });

  it("mostra que está salvando até a nuvem confirmar", async () => {
    let abrir = () => {};
    cloud.gate = new Promise((resolve) => (abrir = resolve));
    const store = newProgress();
    store.setUser("ana");
    expect(store.getStatus()).toBe("syncing");
    abrir();
    await store.settled();
    expect(store.getStatus()).toBe("synced");
  });

  it("mostra a falha e se recupera na próxima tentativa", async () => {
    const store = newProgress();
    cloud.offline = true;
    store.setUser("ana");
    await store.settled();
    expect(store.getStatus()).toBe("error");
    cloud.offline = false;
    await store.sync();
    expect(store.getStatus()).toBe("synced");
  });

  it("avisa a tela quando a situação muda sem o progresso mudar", async () => {
    seedCloud("ana", progress(100, ["a"]));
    const store = newProgress();
    store.setUser("ana");
    await store.settled();
    const vistos: string[] = [];
    store.subscribe(() => vistos.push(store.getStatus()));
    cloud.offline = true;
    await store.sync();
    expect(vistos).toEqual(["syncing", "error"]);
  });

  it("sair da conta no meio de uma gravação não deixa a situação da conta anterior", async () => {
    let abrir = () => {};
    cloud.gate = new Promise((resolve) => (abrir = resolve));
    const store = newProgress();
    store.setUser("ana");
    const fim = store.settled();
    store.setUser(null);
    abrir();
    await fim;
    expect(store.getStatus()).toBe("off");
  });
});

describe("maior sequência de dias", () => {
  it("sobrevive à sequência zerar e vai para outro aparelho", async () => {
    const store = newProgress();
    store.setUser("ana");
    store.update(() => ({ ...progress(10, ["a"], 1, "2026-12-20"), bestStreak: 7 }));
    await store.settled();

    storage = new MemoryStorage();
    const outro = newProgress();
    outro.setUser("ana");
    await outro.settled();
    expect(outro.getState()).toMatchObject({ streak: 1, bestStreak: 7 });
  });

  it("aproveita a sequência de quem ainda não tinha a maior guardada", async () => {
    cloud.rows.set("lesson_progress:ana", {
      xp: 50,
      streak: 5,
      best_streak: 0,
      last_active_date: "2026-12-20",
      lesson_progress: {},
    });
    const store = newProgress();
    store.setUser("ana");
    await store.settled();
    expect(store.getState().bestStreak).toBe(5);
    expect(cloud.rows.get("lesson_progress:ana")?.best_streak).toBe(5);
  });

  it("junta com a de outro aparelho, mesmo quando as duas se somam", () => {
    const ontem = { ...progress(10, ["a"], 6, "2026-12-20"), bestStreak: 6 };
    const hoje = { ...progress(10, ["b"], 1, "2026-12-21"), bestStreak: 3 };
    expect(progressStore.merge(ontem, hoje, null)).toMatchObject({ streak: 7, bestStreak: 7 });
    expect(progressStore.merge(hoje, ontem, null)).toMatchObject({ streak: 7, bestStreak: 7 });
  });
});
