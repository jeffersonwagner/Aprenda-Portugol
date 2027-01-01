import type { LocalStorageLike } from "./syncedStore";

const STORAGE_KEY = "aprenda-portugol:boas-vindas";

/** Lembra, neste navegador, que a tela de boas-vindas já foi vista. */
export function createWelcome(storage: LocalStorageLike) {
  // Se não der para guardar, vale até a página ser fechada
  let seenWithoutStorage = false;
  return {
    isSeen() {
      try {
        return seenWithoutStorage || storage.getItem(STORAGE_KEY) !== null;
      } catch {
        return seenWithoutStorage;
      }
    },
    markSeen() {
      try {
        storage.setItem(STORAGE_KEY, "vista");
      } catch {
        seenWithoutStorage = true;
      }
    },
  };
}
