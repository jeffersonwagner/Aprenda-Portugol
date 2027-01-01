import { describe, expect, it, vi } from "vitest";
import { createSound, MELODIES, type SoundName } from "./sound";

function fakeStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
    removeItem: (key: string) => void data.delete(key),
  };
}

function fakeContext(state = "running") {
  const starts: number[] = [];
  const param = () => ({ value: 0, setValueAtTime: vi.fn(), linearRampToValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() });
  const context = {
    state,
    currentTime: 5,
    destination: {},
    resume: vi.fn(async () => undefined),
    createGain: () => ({ gain: param(), connect: (next: unknown) => next }),
    createOscillator: () => ({
      type: "sine",
      frequency: param(),
      connect: (next: unknown) => next,
      start: (at: number) => void starts.push(at),
      stop: vi.fn(),
    }),
  };
  return { starts, context, open: vi.fn(() => context as unknown as AudioContext) };
}

describe("preferência de som", () => {
  it("começa ligada e é lembrada neste navegador", () => {
    const storage = fakeStorage();
    const sound = createSound(storage, fakeContext().open);
    expect(sound.isOn()).toBe(true);
    sound.setOn(false);
    expect(createSound(storage, fakeContext().open).isOn()).toBe(false);
    sound.setOn(true);
    expect(createSound(storage, fakeContext().open).isOn()).toBe(true);
  });

  it("avisa quem mostra o botão", () => {
    const sound = createSound(fakeStorage(), fakeContext().open);
    const listener = vi.fn();
    const unsubscribe = sound.subscribe(listener);
    sound.setOn(false);
    unsubscribe();
    sound.setOn(true);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("funciona mesmo se o navegador não deixar guardar dados", () => {
    const blocked = () => {
      throw new Error("bloqueado");
    };
    const sound = createSound({ getItem: blocked, setItem: blocked, removeItem: blocked }, fakeContext().open);
    expect(sound.isOn()).toBe(true);
    sound.setOn(false);
    expect(sound.isOn()).toBe(false);
  });
});

describe("tocar", () => {
  it.each(Object.keys(MELODIES) as SoundName[])("%s toca cada nota na hora certa", (name) => {
    const { open, starts } = fakeContext();
    createSound(fakeStorage(), open).play(name);
    expect(starts).toEqual(MELODIES[name].map(({ at }) => 5 + at));
  });

  it("desligado, nem abre o áudio", () => {
    const { open } = fakeContext();
    const sound = createSound(fakeStorage(), open);
    sound.setOn(false);
    sound.play("correct");
    expect(open).not.toHaveBeenCalled();
  });

  it("usa um só contexto de áudio e o retoma se o navegador o pausou", () => {
    const { open, context } = fakeContext("suspended");
    const sound = createSound(fakeStorage(), open);
    sound.play("correct");
    sound.play("wrong");
    expect(open).toHaveBeenCalledTimes(1);
    expect(context.resume).toHaveBeenCalledTimes(2);
  });

  it("sem suporte a áudio, a lição continua", () => {
    const sound = createSound(fakeStorage(), () => {
      throw new Error("sem áudio");
    });
    expect(() => sound.play("correct")).not.toThrow();
  });
});
