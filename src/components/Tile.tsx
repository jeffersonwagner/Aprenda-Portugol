import { MOTIFS, type PieceState } from "../data/mural";

const COLORS = {
  done: ["#1d3f9e", "#ffffff", "#f0b429"],
  locked: ["#dfe5ee", "#e9eef4", "#d3dce9"],
  wrong: ["#a83a26", "#f6e3dd", "#d98b78"],
};

interface TileProps {
  unitId: string;
  state: PieceState | "wrong";
  turn?: number;
  inverted?: boolean;
  /** O tamanho, se não for o do espaço inteiro. No Safari, um azulejo sem largura fica do tamanho da grade toda. */
  className?: string;
}

/** Um azulejo. A próxima peça ainda está em branco, com a moldura amarela. */
export default function Tile({ unitId, state, turn = 0, inverted = false, className = "w-full" }: TileProps) {
  if (state === "next") {
    return (
      <svg viewBox="0 0 60 60" aria-hidden className={`block ${className}`}>
        <rect width="60" height="60" fill="#f0b429" />
        <rect x="4" y="4" width="52" height="52" fill="#ffffff" />
        <path d="M24 18L42 30L24 42Z" fill="#1d3f9e" />
      </svg>
    );
  }
  const [blue, white, accent] = COLORS[state];
  const { figure, accent: detail } = MOTIFS[unitId];
  return (
    <svg viewBox="0 0 60 60" aria-hidden shapeRendering="geometricPrecision" className={`block ${className}`}>
      <rect width="60" height="60" fill={inverted ? white : blue} />
      <g transform={`rotate(${turn * 90} 30 30)`}>
        <path d={figure} fillRule="evenodd" fill={inverted ? blue : white} />
        {detail && <path d={detail} fill={accent} />}
      </g>
    </svg>
  );
}

/** A peça que assina o mural: um P de Portugol. Também é a marca do app. */
export function SignatureTile({ className = "w-full" }: { className?: string }) {
  return (
    <svg viewBox="0 0 60 60" aria-hidden className={`block ${className}`}>
      <rect width="60" height="60" fill="#1d3f9e" />
      <path d="M12 8H26V52H12Z" fill="#ffffff" />
      <path d="M26 8A15 15 0 0 1 26 38Z" fill="#f0b429" />
    </svg>
  );
}
