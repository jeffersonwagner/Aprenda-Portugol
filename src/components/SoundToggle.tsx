import { useSyncExternalStore } from "react";
import { sound } from "../state/sound";

/** Liga e desliga os sons. Ao ligar, toca um exemplo. */
export default function SoundToggle() {
  const on = useSyncExternalStore(sound.subscribe, sound.isOn);
  const label = on ? "Desligar sons" : "Ligar sons";

  function toggle() {
    sound.setOn(!on);
    sound.play("correct");
  }

  return (
    <button
      type="button"
      onClick={toggle}
      // Nos flashcards, espaço e Enter em qualquer lugar da página viram a carta
      onKeyDown={(e) => e.stopPropagation()}
      aria-label={label}
      title={label}
      className="shrink-0 rounded-lg p-1 text-xl leading-none hover:bg-slate-200"
    >
      <span aria-hidden>{on ? "🔊" : "🔇"}</span>
    </button>
  );
}
