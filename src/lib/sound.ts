import type { LocalStorageLike } from "./syncedStore";

const STORAGE_KEY = "aprenda-portugol:som";
const VOLUME = 0.15;

interface Note {
  /** Frequência em Hz. */
  pitch: number;
  /** Início e duração, em segundos. */
  at: number;
  length: number;
}

export type SoundName = "correct" | "wrong" | "complete" | "failed";

/** Os sons são gerados na hora pelo navegador: não há arquivos de áudio. */
export const MELODIES: Record<SoundName, Note[]> = {
  correct: [
    { pitch: 659, at: 0, length: 0.12 },
    { pitch: 988, at: 0.09, length: 0.25 },
  ],
  wrong: [
    { pitch: 247, at: 0, length: 0.16 },
    { pitch: 196, at: 0.13, length: 0.28 },
  ],
  complete: [
    { pitch: 523, at: 0, length: 0.16 },
    { pitch: 659, at: 0.12, length: 0.16 },
    { pitch: 784, at: 0.24, length: 0.16 },
    { pitch: 1047, at: 0.36, length: 0.5 },
  ],
  failed: [
    { pitch: 392, at: 0, length: 0.22 },
    { pitch: 330, at: 0.18, length: 0.22 },
    { pitch: 262, at: 0.36, length: 0.45 },
  ],
};

/** Agenda as notas de um som; cada uma começa e termina sem estalo. */
export function schedule(context: BaseAudioContext, name: SoundName) {
  for (const { pitch, at, length } of MELODIES[name]) {
    const start = context.currentTime + at;
    const oscillator = context.createOscillator();
    const volume = context.createGain();
    oscillator.type = "triangle";
    oscillator.frequency.value = pitch;
    volume.gain.setValueAtTime(0, start);
    volume.gain.linearRampToValueAtTime(VOLUME, start + 0.01);
    volume.gain.exponentialRampToValueAtTime(0.0001, start + length);
    oscillator.connect(volume).connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + length);
  }
}

export function createSound(storage: LocalStorageLike, openContext: () => AudioContext) {
  let on = true;
  try {
    on = storage.getItem(STORAGE_KEY) !== "desligado";
  } catch {
    // Sem acesso ao armazenamento, a escolha vale só até fechar a página
  }
  let context: AudioContext | null = null;
  const listeners = new Set<() => void>();

  return {
    isOn: () => on,
    setOn(value: boolean) {
      on = value;
      try {
        storage.setItem(STORAGE_KEY, on ? "ligado" : "desligado");
      } catch {
        // Idem
      }
      for (const listener of listeners) listener();
    },
    subscribe(listener: () => void): () => void {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    /** Chame em resposta a um toque ou tecla: fora disso, o navegador bloqueia o áudio. */
    play(name: SoundName) {
      if (!on) return;
      try {
        context ??= openContext();
        if (context.state !== "running") context.resume().catch(() => undefined);
        schedule(context, name);
      } catch {
        // O som é só um complemento: sem suporte a áudio, o app segue em silêncio
      }
    },
  };
}

export type Sound = ReturnType<typeof createSound>;
