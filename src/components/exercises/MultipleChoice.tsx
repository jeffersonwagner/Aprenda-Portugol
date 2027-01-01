import { Fragment, type ReactNode } from "react";
import { optionClass } from "../../lib/options";
import type { MultipleChoiceExercise } from "../../types";
import CodeBlock from "../CodeBlock";

interface Props {
  exercise: MultipleChoiceExercise;
  answer: number | null;
  submitted: boolean;
  /** Comentário da resposta: aparece encostado na alternativa escolhida. */
  feedback: ReactNode;
  onChange: (index: number) => void;
}

export default function MultipleChoice({ exercise, answer, submitted, feedback, onChange }: Props) {
  return (
    <div>
      <h1 className="mb-4 text-2xl leading-tight font-extrabold">{exercise.prompt}</h1>
      {exercise.code && <CodeBlock code={exercise.code} className="mb-4" />}
      <div className="flex flex-col gap-2">
        {exercise.options.map((option, index) => {
          const selected = answer === index;
          const correct = index === exercise.correctIndex;
          const note = !submitted ? null : correct ? "correta" : selected ? "sua resposta" : null;
          return (
            <Fragment key={index}>
              <button
                type="button"
                disabled={submitted}
                aria-pressed={selected}
                onClick={() => onChange(index)}
                className={`flex min-h-12 items-center justify-between gap-3 px-4 py-2.5 text-left ${optionClass({ submitted, selected, correct })}`}
              >
                <span className="min-w-0 [overflow-wrap:anywhere]">{option}</span>
                {note && <span className="shrink-0 font-sans font-bold">{note}</span>}
              </button>
              {submitted && selected && <div className="-mt-2">{feedback}</div>}
            </Fragment>
          );
        })}
      </div>
    </div>
  );
}
