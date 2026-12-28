import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { neonCloud } from "../lib/neon";
import { SyncedStore, type StoreConfig, type SyncStatus } from "../lib/syncedStore";
import { useAuth } from "./auth";

export interface SyncInfo {
  status: SyncStatus;
  retry: () => void;
}

/** Estado de progresso ligado à conta conectada; `store` permite alterá-lo. */
export function useSyncedStore<S extends object>(config: StoreConfig<S>) {
  const userId = useAuth().user?.id ?? null;
  const [store] = useState(() => new SyncedStore(config, localStorage, neonCloud));
  const state = useSyncExternalStore(store.subscribe, store.getState);
  const status = useSyncExternalStore(store.subscribe, store.getStatus);

  useEffect(() => store.setUser(userId), [store, userId]);

  useEffect(() => {
    const retry = () => void store.sync();
    window.addEventListener("online", retry);
    return () => window.removeEventListener("online", retry);
  }, [store]);

  const sync = useMemo<SyncInfo>(() => ({ status, retry: () => void store.sync() }), [status, store]);

  return { state, store, sync };
}
