import { useEffect, useState } from "react";
import type { CodeExercise } from "../../types";
import { execute, normalizeOutput, type RunResult } from "../../lib/portugol";
import Button from "../Button";

interface Props {
  exercise: CodeExercise;
  answer: string | null;
  submitted: boolean;
  onChange: (value: string) => void;
}

export default function CodeEditor({ exercise, answer, submitted, onChange }: Props) {
  const [lastRun, setLastRun] = useState<RunResult | null>(null);

  useEffect(() => {
    setLastRun(null);
  }, [exercise.id]);

  useEffect(() => {
    if (submitted && typeof answer === "string" && !lastRun) {
      setLastRun(execute(answer, exercise.inputs ?? []));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [submitted]);

  function handleRun() {
    if (typeof answer === "string") {
      setLastRun(execute(answer, exercise.inputs ?? []));
    }
  }

  const passed =
    lastRun !== null &&
    lastRun.error === null &&
    normalizeOutput(lastRun.output) === normalizeOutput(exercise.expectedOutput);

  return (
    <div>
      <h1 className="mb-3 text-2xl leading-tight font-extrabold">{exercise.prompt}</h1>
      {exercise.inputs && exercise.inputs.length > 0 && (
        <p className="mb-3 text-soft">
          Entradas simuladas, na ordem em que seu programa vai "ler":{" "}
          <span className="font-mono">{exercise.inputs.join(", ")}</span>
        </p>
      )}

      <textarea
        value={answer ?? exercise.starterCode}
        onChange={(e) => onChange(e.target.value)}
        disabled={submitted}
        spellCheck={false}
        rows={12}
        aria-label="Seu programa"
        className="block w-full resize-y bg-night p-4 font-mono text-sm leading-relaxed text-white outline-none focus-visible:ring-4 focus-visible:ring-ochre"
      />

      <Button variant="secondary" onClick={handleRun} disabled={submitted} className="my-3">
        Executar
      </Button>

      {lastRun && (
        <div className="mb-3 bg-white p-4">
          <p className="mb-1 font-bold">
            Saída do console
          </p>
          {lastRun.error ? (
            <pre className="whitespace-pre-wrap font-mono text-sm text-brick">
              {lastRun.error}
            </pre>
          ) : (
            <pre className="whitespace-pre-wrap font-mono text-sm">
              {lastRun.output || "(nenhuma saída)"}
            </pre>
          )}
          {submitted && (
            <p
              className={`mt-2 font-bold ${
                passed ? "text-cobalt" : "text-brick"
              }`}
            >
              {passed ? "A saída é a esperada." : "A saída ainda não é a esperada."}
            </p>
          )}
          {submitted && !passed && exercise.hint && (
            <p className="mt-2 text-soft">Dica: {exercise.hint}</p>
          )}
        </div>
      )}
    </div>
  );
}
