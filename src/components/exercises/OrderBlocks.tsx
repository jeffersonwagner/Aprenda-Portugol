import { useEffect, useState } from "react";
import type { OrderBlocksExercise } from "../../types";
import { shuffle } from "../../lib/exercise";

interface Props {
  exercise: OrderBlocksExercise;
  submitted: boolean;
  onChange: (value: string[]) => void;
}

export default function OrderBlocks({ exercise, submitted, onChange }: Props) {
  const [order, setOrder] = useState<number[]>([]);
  const shuffled = shuffle(
    exercise.blocks.map((_, i) => i),
    exercise.id
  );
  const available = shuffled.filter((i) => !order.includes(i));

  useEffect(() => {
    onChange(order.map((i) => exercise.blocks[i]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order]);

  function place(index: number) {
    if (submitted) return;
    setOrder((prev) => [...prev, index]);
  }

  function removeAt(position: number) {
    if (submitted) return;
    setOrder((prev) => prev.filter((_, i) => i !== position));
  }

  return (
    <div>
      <h1 className="mb-4 text-2xl leading-tight font-extrabold">{exercise.prompt}</h1>

      <div className="mb-3 min-h-24 bg-mist p-2">
        {order.length === 0 && (
          <p className="p-2 text-soft">
            Toque nos blocos abaixo para montar o código na ordem certa.
          </p>
        )}
        <div className="flex flex-col gap-1">
          {order.map((blockIndex, position) => {
            const isCorrectPos =
              exercise.blocks[position] === exercise.blocks[blockIndex];
            const stateClasses = submitted
              ? isCorrectPos
                ? "border-cobalt bg-cobalt text-white"
                : "border-brick bg-brick text-white"
              : "border-cobalt bg-white";
            return (
              <button
                key={position}
                type="button"
                disabled={submitted}
                onClick={() => removeAt(position)}
                className={`min-h-11 border-2 px-3 py-2 text-left font-mono text-[0.9375rem] transition-colors disabled:cursor-default ${stateClasses}`}
              >
                {exercise.blocks[blockIndex]}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {available.map((blockIndex) => (
          <button
            key={blockIndex}
            type="button"
            disabled={submitted}
            onClick={() => place(blockIndex)}
            className="min-h-11 border-2 border-line bg-white px-3 py-2 text-left font-mono text-[0.9375rem] transition-colors hover:border-cobalt disabled:cursor-default disabled:text-muted"
          >
            {exercise.blocks[blockIndex]}
          </button>
        ))}
      </div>

      {order.length > 0 && !submitted && (
        <button
          type="button"
          onClick={() => setOrder([])}
          className="mt-3 py-1 font-semibold text-cobalt underline hover:text-night"
        >
          Limpar
        </button>
      )}
    </div>
  );
}
