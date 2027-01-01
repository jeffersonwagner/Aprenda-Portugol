import { describe, expect, it } from "vitest";
import { lessons } from "./lessons";
import { MOTIFS, muralPieces } from "./mural";
import { units } from "./units";

const done = (ids: string[]) =>
  Object.fromEntries(ids.map((id) => [id, { completed: true, stars: 3 as const, bestScore: 1 }]));

describe("mural", () => {
  it("cada unidade tem o seu desenho", () => {
    expect(Object.keys(MOTIFS).sort()).toEqual(units.map((u) => u.id).sort());
  });

  it("tem uma peça por lição, na ordem do curso", () => {
    expect(muralPieces({}).map((p) => p.lesson.id)).toEqual(lessons.map((l) => l.id));
  });

  it("no começo, só a primeira lição está liberada", () => {
    const states = muralPieces({}).map((p) => p.state);
    expect(states[0]).toBe("next");
    expect(states.slice(1).every((s) => s === "locked")).toBe(true);
  });

  it("as concluídas ficam assentadas e a seguinte é liberada", () => {
    const states = muralPieces(done([lessons[0].id, lessons[1].id])).map((p) => p.state);
    expect(states.slice(0, 4)).toEqual(["done", "done", "next", "locked"]);
  });

  it("completo, não resta peça por assentar", () => {
    expect(muralPieces(done(lessons.map((l) => l.id))).every((p) => p.state === "done")).toBe(true);
  });
});
