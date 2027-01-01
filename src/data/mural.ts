import type { Lesson, ProgressState, Unit } from "../types";
import { lessons } from "./lessons";
import { units } from "./units";

/** Formas de um azulejo, num quadrado de 60 por 60. O que elas não cobrem é o fundo da peça. */
export interface Motif {
  figure: string;
  accent?: string;
}

const dot = (x: number, y: number) => `M${x - 7} ${y}a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z`;

/** Um desenho por unidade, inspirado no assunto dela. */
export const MOTIFS: Record<string, Motif> = {
  // A primeira curva
  "primeiros-passos": { figure: "M0 0H60A60 60 0 0 1 0 60Z" },
  // Faixas que atravessam a peça: o que entra e o que sai
  "entrada-saida": { figure: "M0 0H30L60 60H30Z", accent: "M45 0H60V30Z" },
  // Dois caminhos e o losango da condição
  decisoes: { figure: "M0 0H60L0 60Z", accent: "M30 15L45 30L30 45L15 30Z" },
  // Voltas
  repeticoes: {
    figure: "M0 0H60A60 60 0 0 1 0 60V40A40 40 0 0 0 40 0H20A20 20 0 0 1 0 20Z",
    accent: "M0 0H20A20 20 0 0 1 0 20Z",
  },
  // Posições lado a lado
  vetores: { figure: "M0 0H15V60H0ZM30 0H45V60H30Z" },
  // O que entra por um lado e volta pelo outro
  funcoes: { figure: "M0 30A30 30 0 0 1 60 30Z", accent: "M0 30A30 30 0 0 0 60 30Z" },
  // O sinal de mais
  "operadores-aritmeticos": { figure: "M0 20H20V0H40V20H60V40H40V60H20V40H0Z" },
  // Um leque de casos
  "escolha-caso": { figure: "M0 0L60 20V0ZM0 0L20 60H0Z", accent: "M0 0L60 40V60H40Z" },
  // Linhas e colunas
  matrizes: { figure: [10, 30, 50].flatMap((x) => [10, 30, 50].map((y) => dot(x, y))).join("") },
  // Linhas de texto
  textos: { figure: "M0 8H60V18H0ZM0 26H38V36H0ZM0 44H50V54H0Z" },
  // Uma peça dentro da outra
  recursao: { figure: "M0 0H48V48H0ZM0 0V34H34V0Z", accent: "M0 0H20V20H0Z" },
};

export type PieceState = "done" | "next" | "locked";

export interface Piece {
  lesson: Lesson;
  unit: Unit;
  /** Giro da peça, em quartos de volta: é o que faz o desenho se encaixar de formas diferentes. */
  turn: number;
  /** Alterna o azul e o branco de uma unidade para a outra. */
  inverted: boolean;
  state: PieceState;
}

/** As peças do mural, uma por lição. A próxima é a primeira que ainda não foi concluída. */
export function muralPieces(progress: ProgressState["lessonProgress"]): Piece[] {
  const next = lessons.find((lesson) => !progress[lesson.id]?.completed);
  return units.flatMap((unit, unitIndex) =>
    lessons
      .filter((lesson) => lesson.unitId === unit.id)
      .map((lesson, i) => ({
        lesson,
        unit,
        turn: (i * 3 + unitIndex) % 4,
        inverted: unitIndex % 2 === 1,
        state: progress[lesson.id]?.completed ? "done" : lesson === next ? "next" : "locked",
      }))
  );
}
