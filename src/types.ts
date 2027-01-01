export type ExerciseType =
  | "multiple-choice"
  | "fill-blank"
  | "order-blocks"
  | "code";

export interface BaseExercise {
  id: string;
  type: ExerciseType;
  prompt: string;
  code?: string;
  explanation?: string;
}

export interface MultipleChoiceExercise extends BaseExercise {
  type: "multiple-choice";
  options: string[];
  correctIndex: number;
}

export interface FillBlankExercise extends BaseExercise {
  type: "fill-blank";
  /** Code containing a single "___" placeholder for the blank. */
  code: string;
  options: string[];
  correctAnswer: string;
}

export interface OrderBlocksExercise extends BaseExercise {
  type: "order-blocks";
  /** Lines of code in the correct order; will be shuffled for the user. */
  blocks: string[];
}

export interface CodeExercise extends BaseExercise {
  type: "code";
  /** Skeleton code pre-filled in the editor, with a comment marking where to write. */
  starterCode: string;
  /** Values fed to `leia(...)` calls in order, as raw strings. */
  inputs?: string[];
  /** Expected console output, compared with whitespace-per-line trimmed. */
  expectedOutput: string;
  /** Shown as a hint after a wrong attempt. */
  hint?: string;
}

export type Exercise =
  | MultipleChoiceExercise
  | FillBlankExercise
  | OrderBlocksExercise
  | CodeExercise;

export interface Lesson {
  id: string;
  unitId: string;
  title: string;
  description: string;
  icon: string;
  exercises: Exercise[];
}

export interface Unit {
  id: string;
  title: string;
  description: string;
  color: string;
}

export interface LessonProgress {
  completed: boolean;
  stars: 0 | 1 | 2 | 3;
  bestScore: number;
}

export interface ProgressState {
  xp: number;
  /** Sequência de dias atual; volta a 1 quando se pula um dia. */
  streak: number;
  /** Maior sequência já feita. */
  bestStreak: number;
  lastActiveDate: string | null;
  lessonProgress: Record<string, LessonProgress>;
}

export type FlashcardLevel = "facil" | "medio" | "dificil";

export interface Flashcard {
  id: string;
  level: FlashcardLevel;
  question: string;
  content: string;
  hint?: string;
  answer: string;
  solution: string;
  explanation?: string;
  points: number;
}

export type FlashcardResult = "correct" | "wrong";

export interface FlashcardsState {
  results: Record<string, FlashcardResult>;
  totalScore: number;
}
