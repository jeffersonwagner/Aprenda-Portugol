import { describe, expect, it } from "vitest";
import { createWelcome } from "./welcome";

function fakeStorage() {
  const data = new Map<string, string>();
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
    removeItem: (key: string) => void data.delete(key),
  };
}

describe("boas-vindas já vistas", () => {
  it("começa como não vista e é lembrada neste navegador", () => {
    const storage = fakeStorage();
    const welcome = createWelcome(storage);
    expect(welcome.isSeen()).toBe(false);
    welcome.markSeen();
    expect(welcome.isSeen()).toBe(true);
    expect(createWelcome(storage).isSeen()).toBe(true);
  });

  it("se o navegador não deixar guardar dados, vale até fechar a página", () => {
    const blocked = () => {
      throw new Error("bloqueado");
    };
    const welcome = createWelcome({ getItem: blocked, setItem: blocked, removeItem: blocked });
    expect(welcome.isSeen()).toBe(false);
    welcome.markSeen();
    expect(welcome.isSeen()).toBe(true);
  });
});
