import { expect } from "vitest";
import { execute } from "./index";

/** Envolve comandos em `programa { funcao inicio() { ... } }`. */
export function inicio(comandos: string): string {
  return `programa\n{\n  funcao inicio()\n  {\n${comandos}\n  }\n}`;
}

/** Executa o programa, exige que não haja erro e devolve a saída exata do console. */
export function saida(programa: string, entradas: string[] = []): string {
  const resultado = execute(programa, entradas);
  expect(resultado.error).toBeNull();
  return resultado.output;
}

/** Executa um programa que deve ser recusado e devolve a mensagem de erro. */
export function erro(programa: string, entradas: string[] = []): string {
  const resultado = execute(programa, entradas);
  expect(resultado.error).not.toBeNull();
  return resultado.error ?? "";
}
