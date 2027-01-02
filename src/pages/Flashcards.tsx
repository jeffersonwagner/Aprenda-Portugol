import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Link } from "react-router-dom";
import Button from "../components/Button";
import CodeBlock from "../components/CodeBlock";
import NewAchievements from "../components/NewAchievements";
import SoundToggle from "../components/SoundToggle";
import type { Achievement } from "../data/achievements";
import { flashcards } from "../data/flashcards";
import { cardIdsForLevel, useFlashcardsProgress } from "../state/flashcardsProgress";
import { sound } from "../state/sound";
import type { Flashcard, FlashcardLevel, FlashcardResult } from "../types";

type LevelFilter = FlashcardLevel | "todos";

const LEVELS: { id: LevelFilter; label: string }[] = [
  { id: "facil", label: "Fácil" },
  { id: "medio", label: "Médio" },
  { id: "dificil", label: "Difícil" },
  { id: "todos", label: "Todos" },
];

const LEVEL_LABEL = Object.fromEntries(LEVELS.map(({ id, label }) => [id, label]));

const BADGE_CLASSES: Record<FlashcardLevel, string> = {
  facil: "bg-sky text-cobalt",
  medio: "bg-ochre text-night",
  dificil: "bg-night text-white",
};

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function deckForLevel(level: LevelFilter): Flashcard[] {
  return level === "todos" ? flashcards : flashcards.filter((c) => c.level === level);
}

export default function Flashcards() {
  const { state, recordResult, masteredCount } = useFlashcardsProgress();

  const [level, setLevel] = useState<LevelFilter>("facil");
  const [deck, setDeck] = useState<Flashcard[]>(() => deckForLevel("facil"));
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [sessionCorrect, setSessionCorrect] = useState(0);
  const [sessionWrong, setSessionWrong] = useState(0);
  const [streak, setStreak] = useState(0);
  const [showCompletion, setShowCompletion] = useState(false);
  const [earned, setEarned] = useState<Achievement[]>([]);

  const flippedAt = useRef(0);

  const card = deck[index];
  const cardIds = cardIdsForLevel(flashcards, level);
  const mastered = masteredCount(cardIds);

  function resetCardView() {
    setFlipped(false);
    setShowHint(false);
  }

  function selectLevel(newLevel: LevelFilter) {
    setLevel(newLevel);
    setDeck(deckForLevel(newLevel));
    setIndex(0);
    setShowCompletion(false);
    resetCardView();
  }

  function goNext() {
    if (index < deck.length - 1) {
      setIndex((i) => i + 1);
      resetCardView();
    }
  }

  function goPrev() {
    if (index > 0) {
      setIndex((i) => i - 1);
      resetCardView();
    }
  }

  function shuffleDeck() {
    setDeck((d) => shuffleArray(d));
    setIndex(0);
    setShowCompletion(false);
    resetCardView();
  }

  function flip() {
    flippedAt.current = Date.now();
    setFlipped((f) => !f);
  }

  /** Depois de um clique, o foco sai do botão, para o espaço continuar virando a carta. */
  function releaseFocus(e: MouseEvent) {
    const byPointer = e.detail > 0;
    if (byPointer && document.activeElement instanceof HTMLElement) document.activeElement.blur();
  }

  function mark(result: FlashcardResult) {
    // "Acertei" aparece no lugar de "Virar carta": um toque duplo não pode valer como resposta
    if (!card || Date.now() - flippedAt.current < 400) return;
    let bonus = 0;
    if (result === "correct") {
      const newStreak = streak + 1;
      bonus = newStreak >= 3 ? Math.floor(card.points * 1.5) : card.points;
      setStreak(newStreak);
      setSessionCorrect((c) => c + 1);
    } else {
      setStreak(0);
      setSessionWrong((c) => c + 1);
    }
    setEarned(recordResult(card.id, result, bonus));

    const mergedResults = { ...state.results, [card.id]: result };
    const allMastered = deck.every((c) => mergedResults[c.id] === "correct");
    const finished = index === deck.length - 1 && allMastered;
    sound.play(finished ? "complete" : result);

    if (index < deck.length - 1) {
      setIndex((i) => i + 1);
      resetCardView();
    } else if (finished) {
      setShowCompletion(true);
    } else {
      resetCardView();
    }
  }

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === " " || e.key === "Enter") {
        // Com o foco do teclado num link ou botão, a tecla é dele
        if ((e.target as Element).closest("a, button")) return;
        e.preventDefault();
        flip();
      } else if (e.key === "ArrowRight") {
        goNext();
      } else if (e.key === "ArrowLeft") {
        goPrev();
      } else if (e.key === "1" && flipped) {
        mark("correct");
      } else if (e.key === "2" && flipped) {
        mark("wrong");
      } else if (e.key.toLowerCase() === "h" && card?.hint) {
        setShowHint((s) => !s);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flipped, index, deck, streak, card]);

  if (!card) return null;

  const quietButton = "min-h-11 px-3 font-bold text-cobalt hover:text-night disabled:cursor-not-allowed disabled:text-line";

  return (
    <main onClick={releaseFocus} className="mx-auto max-w-xl px-4 pt-4 pb-6 sm:px-6">
      <Link to="/praticar" className="font-semibold text-muted hover:text-night">
        Voltar para Praticar
      </Link>

      <div className="mb-3 flex items-center justify-between">
        <h1 className="text-3xl leading-tight font-extrabold">Flashcards</h1>
        <SoundToggle />
      </div>

      <div className="mb-4 grid grid-cols-4 gap-1">
        {LEVELS.map((l) => (
          <button
            key={l.id}
            type="button"
            aria-pressed={level === l.id}
            onClick={() => selectLevel(l.id)}
            className={`min-h-11 px-2 font-bold transition-colors ${
              level === l.id ? "bg-cobalt text-white" : "bg-white text-soft hover:text-night"
            }`}
          >
            {l.label}
          </button>
        ))}
      </div>

      <dl className="mb-4 flex gap-8">
        <div>
          <dt className="text-[0.9375rem] text-soft">Dominados</dt>
          <dd className="text-xl leading-tight font-extrabold">
            {mastered} de {cardIds.length}
          </dd>
        </div>
        <div>
          <dt className="text-[0.9375rem] text-soft">Pontos</dt>
          <dd className="text-xl leading-tight font-extrabold">{state.totalScore}</dd>
        </div>
        <div>
          <dt className="text-[0.9375rem] text-soft">Acertos seguidos</dt>
          <dd
            key={streak}
            className={`w-fit text-xl leading-tight font-extrabold ${streak > 0 ? "motion-safe:animate-pop" : ""}`}
          >
            {streak}
          </dd>
        </div>
      </dl>

      {showCompletion && (
        <div role="status" className="mb-4 bg-sky p-4">
          <p className="text-xl leading-tight font-extrabold text-cobalt">
            {level === "todos" ? "Você dominou todos os níveis" : `Você dominou o nível ${LEVEL_LABEL[level].toLowerCase()}`}
          </p>
          <p className="mt-1">Todos os cards daqui já foram acertados pelo menos uma vez.</p>
        </div>
      )}

      <div className={earned.length > 0 ? "mb-4" : ""}>
        <NewAchievements achievements={earned} />
      </div>

      {/* Com key, a próxima carta já entra de frente; sem ela, a atual desviraria mostrando a resposta nova */}
      <div key={card.id} className="flip-scene mb-1 motion-safe:animate-rise">
        {/* O toque na carta é um atalho: para teclado e leitor de tela, há o botão logo abaixo */}
        <div className={`flip-card cursor-pointer ${flipped ? "flipped" : ""}`} onClick={flip}>
          <div inert={flipped} className="flip-face border-t-8 border-ochre bg-white p-5">
            <div className="mb-3 flex items-start justify-between gap-3">
              <h2 className="text-2xl leading-tight font-extrabold">{card.question}</h2>
              <span className={`shrink-0 px-2 py-0.5 text-[0.9375rem] font-bold ${BADGE_CLASSES[card.level]}`}>
                {LEVEL_LABEL[card.level]}
              </span>
            </div>
            <p className="text-lg leading-snug">{card.content}</p>
            {showHint && card.hint && (
              <p className="mt-4 bg-sky p-3">
                <strong>Dica:</strong> {card.hint}
              </p>
            )}
            <p className="mt-6 text-[0.9375rem] text-muted">Toque na carta para ver a solução.</p>
          </div>

          <div inert={!flipped} className="flip-face flip-face-back border-t-8 border-cobalt bg-white p-5">
            <h2 className="mb-3 text-xl leading-tight font-extrabold">{card.answer}</h2>
            <CodeBlock code={card.solution} className="mb-3" />
            {card.explanation && <p className="leading-snug">{card.explanation}</p>}
          </div>
        </div>
      </div>

      {/* Sempre à vista: presa acima do menu no celular, e na borda da janela em telas largas */}
      <div className="sticky bottom-[calc(3.75rem+env(safe-area-inset-bottom))] z-10 -mx-4 grid grid-cols-2 gap-2 bg-plaster px-4 py-3 sm:-mx-6 sm:px-6 md:bottom-0">
        {flipped ? (
          <>
            <Button variant="secondary" onClick={() => mark("wrong")}>
              Errei
            </Button>
            <Button onClick={() => mark("correct")}>Acertei</Button>
          </>
        ) : (
          <>
            <Button variant="secondary" disabled={!card.hint} onClick={() => setShowHint((s) => !s)}>
              {showHint ? "Esconder dica" : "Ver dica"}
            </Button>
            <Button onClick={flip}>Virar carta</Button>
          </>
        )}
      </div>

      <div className="mb-4 flex items-center justify-between">
        <button type="button" onClick={goPrev} disabled={index === 0} className={quietButton}>
          Anterior
        </button>
        <span className="font-semibold text-soft tabular-nums">
          {index + 1} de {deck.length}
        </span>
        <button type="button" onClick={goNext} disabled={index === deck.length - 1} className={quietButton}>
          Próxima
        </button>
      </div>

      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 text-[0.9375rem] text-soft">
        <p>
          Nesta sessão: {sessionCorrect} {sessionCorrect === 1 ? "acerto" : "acertos"} e {sessionWrong}{" "}
          {sessionWrong === 1 ? "erro" : "erros"}.
        </p>
        <button type="button" onClick={shuffleDeck} className="py-1 font-bold text-cobalt underline hover:text-night">
          Embaralhar cartas
        </button>
      </div>
      <p className="mt-3 hidden text-[0.9375rem] text-muted md:block">
        No teclado: espaço vira a carta, as setas navegam, 1 marca acerto, 2 marca erro e H mostra a dica.
      </p>
    </main>
  );
}
