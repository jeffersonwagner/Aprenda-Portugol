// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import Tile, { SignatureTile } from "./Tile";

afterEach(cleanup);

// Sem largura definida, o Safari dá ao azulejo o tamanho da grade inteira
it.each([
  ["assentado", () => <Tile unitId="decisoes" state="done" />],
  ["próximo", () => <Tile unitId="decisoes" state="next" />],
  ["da assinatura", () => <SignatureTile />],
])("o azulejo %s ocupa só o próprio espaço, se ninguém definir o tamanho", (_, tile) => {
  const { container } = render(tile());
  expect(container.querySelector("svg")?.classList.contains("w-full")).toBe(true);
});
