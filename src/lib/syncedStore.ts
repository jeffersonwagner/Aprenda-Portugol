/** O que o app precisa da nuvem. As duas operações lançam erro se falharem. */
export interface Cloud {
  /** A linha do usuário, ou null se ele ainda não tem nenhuma. */
  fetchRow(table: string, userId: string): Promise<Record<string, unknown> | null>;
  upsertRow(table: string, userId: string, data: Record<string, unknown>): Promise<void>;
}

export type LocalStorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">;

/** "off" quando não há conta conectada: o progresso fica só neste navegador. */
export type SyncStatus = "off" | "syncing" | "synced" | "error";

export interface StoreConfig<S extends object> {
  storageKey: string;
  table: string;
  empty: S;
  /**
   * Junta dois estados sem perder progresso. `base` é o último estado em que este aparelho e a
   * nuvem estavam iguais (null se ainda não houve): permite saber o que mudou aqui desde então.
   */
  merge(local: S, other: S, base: S | null): S;
  toRow(state: S): Record<string, unknown>;
  fromRow(row: Record<string, unknown>): S;
}

/**
 * Progresso guardado no navegador e, com uma conta conectada, também na nuvem.
 *
 * - Toda gravação na nuvem lê a linha atual e junta com ela antes. Se a leitura falhar, nada é
 *   gravado, e a mudança sobe na próxima sincronização.
 * - O progresso de visitante e o de cada conta ficam em chaves separadas do localStorage, para
 *   que uma conta não receba o progresso de outra no mesmo navegador.
 */
export class SyncedStore<S extends object> {
  private state: S;
  private base: S | null = null;
  private userId: string | null = null;
  private listeners = new Set<() => void>();
  private running: Promise<void> | null = null;
  private pending = false;
  private status: SyncStatus = "off";
  private config: StoreConfig<S>;
  private storage: LocalStorageLike;
  private cloud: Cloud;

  constructor(config: StoreConfig<S>, storage: LocalStorageLike, cloud: Cloud) {
    this.config = config;
    this.storage = storage;
    this.cloud = cloud;
    this.state = this.load(null);
  }

  getState = (): S => this.state;

  getStatus = (): SyncStatus => this.status;

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  update(change: (state: S) => S) {
    this.setState(change(this.state));
    void this.sync();
  }

  /** Passa a usar o progresso desta conta, ou o de visitante quando for null. */
  setUser(userId: string | null) {
    if (userId === this.userId) return;
    this.userId = userId;
    this.base = null;
    if (userId === null) {
      this.setStatus("off");
      this.setState(this.load(null));
      return;
    }
    const saved = this.setState(this.config.merge(this.load(userId), this.load(null), null));
    // O progresso de visitante agora é desta conta; só sai do lugar antigo se a cópia foi salva
    if (saved) this.storage.removeItem(this.key(null));
    void this.sync();
  }

  /** Junta com a nuvem e grava o que faltar lá. Uma falha é tentada de novo na próxima chamada. */
  sync(): Promise<void> {
    if (this.userId === null) return Promise.resolve();
    this.pending = true;
    this.setStatus("syncing");
    this.running ??= this.runSync();
    return this.running;
  }

  /** Termina quando não houver sincronização em andamento. */
  settled(): Promise<void> {
    return this.running ?? Promise.resolve();
  }

  private async runSync() {
    let failed = false;
    while (this.pending && this.userId !== null) {
      this.pending = false;
      try {
        await this.syncOnce(this.userId);
        failed = false;
      } catch (error) {
        failed = true;
        console.error(`Erro ao sincronizar ${this.config.table}:`, error);
      }
    }
    this.running = null;
    if (this.userId !== null) this.setStatus(failed ? "error" : "synced");
  }

  private async syncOnce(userId: string) {
    const { table, merge, toRow, fromRow } = this.config;
    const row = await this.cloud.fetchRow(table, userId);
    if (this.userId !== userId) return;
    if (row) this.setState(merge(this.state, fromRow(row), this.base));
    const synced = this.state;
    if (!row || !sameJson(toRow(synced), toRow(fromRow(row)))) {
      await this.cloud.upsertRow(table, userId, toRow(synced));
      if (this.userId !== userId) return;
    }
    this.base = synced;
  }

  /** Troca o estado e o salva no navegador; devolve se conseguiu salvar. */
  private setState(state: S): boolean {
    this.state = state;
    let saved = true;
    try {
      this.storage.setItem(this.key(this.userId), JSON.stringify(state));
    } catch {
      saved = false; // navegação privada ou armazenamento cheio
    }
    this.notify();
    return saved;
  }

  private setStatus(status: SyncStatus) {
    if (status === this.status) return;
    this.status = status;
    this.notify();
  }

  private notify() {
    for (const listener of this.listeners) listener();
  }

  private load(userId: string | null): S {
    try {
      const raw = this.storage.getItem(this.key(userId));
      return raw ? { ...this.config.empty, ...JSON.parse(raw) } : this.config.empty;
    } catch {
      return this.config.empty;
    }
  }

  private key(userId: string | null): string {
    return userId === null ? this.config.storageKey : `${this.config.storageKey}:${userId}`;
  }
}

/** Compara sem depender da ordem das chaves, que o jsonb do Postgres não preserva. */
function sameJson(a: unknown, b: unknown): boolean {
  if (a === null || b === null || typeof a !== "object" || typeof b !== "object") return a === b;
  const keys = Object.keys(a);
  return (
    keys.length === Object.keys(b).length &&
    keys.every((key) => key in b && sameJson(a[key as keyof typeof a], b[key as keyof typeof b]))
  );
}
