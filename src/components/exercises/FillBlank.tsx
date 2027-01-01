import { optionClass } from "../../lib/options";
import type { FillBlankExercise } from "../../types";

interface Props {
  exercise: FillBlankExercise;
  answer: string | null;
  submitted: boolean;
  onChange: (value: string) => void;
}

export default function FillBlank({ exercise, answer, submitted, onChange }: Props) {
  const [before, after] = exercise.code.split("___");

  return (
    <div>
      <h1 className="mb-4 text-2xl leading-tight font-extrabold">{exercise.prompt}</h1>
      <pre className="mb-4 overflow-x-auto bg-night p-4 text-left font-mono text-sm leading-relaxed text-white">
        <code>
          {before}
          <span className="bg-ochre px-1 font-bold text-night">{answer ?? "    "}</span>
          {after}
        </code>
      </pre>
      <div className="flex flex-wrap gap-2">
        {exercise.options.map((option) => {
          const selected = answer === option;
          return (
            <button
              key={option}
              type="button"
              disabled={submitted}
              aria-pressed={selected}
              onClick={() => onChange(option)}
              className={`min-h-12 px-4 py-2 ${optionClass({ submitted, selected, correct: option === exercise.correctAnswer })}`}
            >
              {option}
            </button>
          );
        })}
      </div>
    </div>
  );
}
