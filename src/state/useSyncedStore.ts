import { useEffect, useState, useSyncExternalStore } from "react";
import { neonCloud } from "../lib/neon";
import { SyncedStore, type StoreConfig } from "../lib/syncedStore";
import { useAuth } from "./auth";

/** Estado de progresso ligado à conta conectada; `store` permite alterá-lo. */
export function useSyncedStore<S extends object>(config: StoreConfig<S>) {
  const userId = useAuth().user?.id ?? null;
  const [store] = useState(() => new SyncedStore(config, localStorage, neonCloud));
  const state = useSyncExternalStore(store.subscribe, store.getState);

  useEffect(() => store.setUser(userId), [store, userId]);

  useEffect(() => {
    const retry = () => void store.sync();
    window.addEventListener("online", retry);
    return () => window.removeEventListener("online", retry);
  }, [store]);

  return { state, store };
}
