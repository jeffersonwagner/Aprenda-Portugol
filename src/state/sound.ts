import { createSound } from "../lib/sound";

/** Os sons do app, com a escolha guardada neste navegador. */
export const sound = createSound(localStorage, () => new AudioContext());
