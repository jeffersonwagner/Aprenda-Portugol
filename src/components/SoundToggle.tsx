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
      className="flex h-10 w-10 shrink-0 items-center justify-center hover:bg-mist"
    >
      <svg viewBox="0 0 24 24" aria-hidden className="w-6" fill="none" stroke="currentColor" strokeWidth="2.4">
        <path d="M3 9H8L14 4V20L8 15H3Z" fill="currentColor" strokeLinejoin="round" />
        {on ? <path d="M17.5 8.5A5 5 0 0 1 17.5 15.5" /> : <path d="M17 9L22 15M22 9L17 15" />}
      </svg>
    </button>
  );
}
