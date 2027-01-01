import { useEffect, useRef } from "react";

interface FeedbackProps {
  correct: boolean;
  explanation?: string;
}

/** Comentário da resposta, junto do exercício. */
export default function Feedback({ correct, explanation }: FeedbackProps) {
  const box = useRef<HTMLDivElement>(null);

  // Em exercícios longos, a resposta pode aparecer fora da tela
  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    box.current?.scrollIntoView({ block: "nearest", behavior: still ? "auto" : "smooth" });
  }, []);

  return (
    <div
      ref={box}
      role="status"
      className={`scroll-my-24 p-4 motion-safe:animate-rise ${correct ? "bg-sky" : "bg-clay"}`}
    >
      <p className={`text-xl leading-tight font-extrabold ${correct ? "text-cobalt" : "text-brick"}`}>
        {correct ? "Isso mesmo" : "Não foi dessa vez"}
      </p>
      {explanation && <p className="mt-1 leading-snug">{explanation}</p>}
    </div>
  );
}
