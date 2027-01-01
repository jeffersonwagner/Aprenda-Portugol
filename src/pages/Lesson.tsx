import { useEffect, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import Button from "../components/Button";
import Feedback from "../components/Feedback";
import LessonComplete from "../components/LessonComplete";
import LessonFailed from "../components/LessonFailed";
import LessonFrieze from "../components/LessonFrieze";
import SoundToggle from "../components/SoundToggle";
import CodeEditor from "../components/exercises/CodeEditor";
import FillBlank from "../components/exercises/FillBlank";
import MultipleChoice from "../components/exercises/MultipleChoice";
import OrderBlocks from "../components/exercises/OrderBlocks";
import { getLessonById } from "../data/lessons";
import { checkAnswer, isAnswerComplete, type Answer } from "../lib/exercise";
import type { Exercise } from "../types";
import { useProgress, type LessonResultOutput } from "../state/progress";
import { sound } from "../state/sound";

const MAX_ATTEMPTS = 5;

type Phase = "playing" | "complete" | "failed";

export default function LessonPage() {
  const { lessonId } = useParams<{ lessonId: string }>();
  const navigate = useNavigate();
  const { recordLessonResult } = useProgress();

  const lesson = lessonId ? getLessonById(lessonId) : undefined;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answer, setAnswer] = useState<Answer>(null);
  const [submitted, setSubmitted] = useState(false);
  const [lastCorrect, setLastCorrect] = useState(false);
  const [attempts, setAttempts] = useState(MAX_ATTEMPTS);
  /** Acerto ou erro de cada exercício já respondido. */
  const [results, setResults] = useState<boolean[]>([]);
  const [phase, setPhase] = useState<Phase>("playing");
  const [result, setResult] = useState<LessonResultOutput | null>(null);

  function initialAnswerFor(ex: Exercise | undefined): Answer {
    return ex?.type === "code" ? ex.starterCode : null;
  }

  function resetAttempt() {
    setCurrentIndex(0);
    setAnswer(initialAnswerFor(lesson?.exercises[0]));
    setSubmitted(false);
    setLastCorrect(false);
    setAttempts(MAX_ATTEMPTS);
    setResults([]);
    setPhase("playing");
    setResult(null);
  }

  // Restart the attempt whenever the learner navigates to a different lesson.
  useEffect(() => {
    resetAttempt();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lessonId]);

  if (!lesson) {
    return <Navigate to="/" replace />;
  }

  const exercise = lesson.exercises[currentIndex];
  const correctCount = results.filter(Boolean).length;

  function handleSubmit() {
    const isCorrect = checkAnswer(exercise, answer);
    setLastCorrect(isCorrect);
    setSubmitted(true);
    sound.play(isCorrect ? "correct" : "wrong");
    setResults([...results, isCorrect]);
    if (!isCorrect) setAttempts(attempts - 1);
  }

  function handleContinue() {
    if (attempts <= 0 && !lastCorrect) {
      setPhase("failed");
      sound.play("failed");
      return;
    }
    if (currentIndex + 1 >= lesson!.exercises.length) {
      const output = recordLessonResult({
        lessonId: lesson!.id,
        totalExercises: lesson!.exercises.length,
        correctCount,
        mistakes: results.length - correctCount,
      });
      setResult(output);
      setPhase("complete");
      sound.play("complete");
      return;
    }
    setCurrentIndex(currentIndex + 1);
    setAnswer(initialAnswerFor(lesson!.exercises[currentIndex + 1]));
    setSubmitted(false);
    setLastCorrect(false);
  }

  if (phase === "complete" && result) {
    return (
      <LessonComplete
        lesson={lesson}
        stars={result.stars}
        xpGained={result.xpGained}
        correctCount={correctCount}
        newAchievements={result.newAchievements}
        onContinue={() => navigate("/")}
      />
    );
  }

  if (phase === "failed") {
    return <LessonFailed lesson={lesson} onRetry={resetAttempt} onExit={() => navigate("/")} />;
  }

  const feedback = submitted ? <Feedback correct={lastCorrect} explanation={exercise.explanation} /> : null;

  return (
    <div className="mx-auto flex min-h-svh max-w-4xl flex-col">
      <header className="flex h-14 items-center gap-2 px-2 sm:px-4">
        <button
          type="button"
          onClick={() => navigate("/")}
          aria-label="Sair da lição"
          className="flex h-10 w-10 shrink-0 items-center justify-center hover:bg-mist"
        >
          <svg viewBox="0 0 24 24" aria-hidden className="w-6" stroke="currentColor" strokeWidth="3">
            <path d="M5 5L19 19M19 5L5 19" />
          </svg>
        </button>
        <p className="min-w-0 flex-1 truncate text-lg font-semibold">{lesson.title}</p>
        <p
          key={attempts}
          className={`font-semibold whitespace-nowrap ${attempts < MAX_ATTEMPTS ? "text-brick motion-safe:animate-pop" : ""}`}
        >
          {attempts} {attempts === 1 ? "tentativa" : "tentativas"}
        </p>
        <SoundToggle />
      </header>

      <div className="flex flex-1 flex-col md:flex-row md:gap-10 md:px-4 md:pt-4">
        <LessonFrieze unitId={lesson.unitId} total={lesson.exercises.length} results={results} />

        <div className="flex min-w-0 flex-1 flex-col">
          <main className="flex-1 px-4 py-6 sm:px-6 md:flex-none md:px-0 md:pt-0">
            <div className={submitted && !lastCorrect ? "motion-safe:animate-shake" : ""}>
              {exercise.type === "multiple-choice" && (
                <MultipleChoice
                  key={exercise.id}
                  exercise={exercise}
                  answer={typeof answer === "number" ? answer : null}
                  submitted={submitted}
                  feedback={feedback}
                  onChange={setAnswer}
                />
              )}
              {exercise.type === "fill-blank" && (
                <FillBlank
                  key={exercise.id}
                  exercise={exercise}
                  answer={typeof answer === "string" ? answer : null}
                  submitted={submitted}
                  onChange={setAnswer}
                />
              )}
              {exercise.type === "order-blocks" && (
                <OrderBlocks key={exercise.id} exercise={exercise} submitted={submitted} onChange={setAnswer} />
              )}
              {exercise.type === "code" && (
                <CodeEditor
                  key={exercise.id}
                  exercise={exercise}
                  answer={typeof answer === "string" ? answer : null}
                  submitted={submitted}
                  onChange={setAnswer}
                />
              )}
            </div>
            {exercise.type !== "multiple-choice" && <div className="mt-3">{feedback}</div>}
          </main>

          <div className="sticky bottom-0 bg-plaster px-4 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:px-6 md:px-0">
            {submitted ? (
              <Button onClick={handleContinue} className="w-full">
                Continuar
              </Button>
            ) : (
              <Button onClick={handleSubmit} disabled={!isAnswerComplete(exercise, answer)} className="w-full">
                Verificar
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
