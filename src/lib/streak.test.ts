import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { dateKey, nextStreak } from "./streak";

describe("dateKey", () => {
  beforeEach(() => void vi.stubEnv("TZ", "America/Sao_Paulo"));
  afterEach(() => void vi.unstubAllEnvs());

  it("às 22h em Brasília ainda é o mesmo dia", () => {
    expect(dateKey(new Date("2026-12-28T22:00:00-03:00"))).toBe("2026-12-28");
  });

  it("vira à meia-noite local", () => {
    expect(dateKey(new Date("2026-12-28T23:59:59-03:00"))).toBe("2026-12-28");
    expect(dateKey(new Date("2026-12-29T00:00:00-03:00"))).toBe("2026-12-29");
  });

  it("completa mês e dia com zero", () => {
    expect(dateKey(new Date("2027-01-05T12:00:00-03:00"))).toBe("2027-01-05");
  });
});

describe("nextStreak", () => {
  it.each([
    ["primeira lição", 0, null, 1],
    ["segunda lição no mesmo dia", 4, "2026-12-28", 4],
    ["dia seguinte", 4, "2026-12-27", 5],
    ["pulou um dia", 4, "2026-12-26", 1],
    ["virada de mês", 4, "2026-11-30", 1],
    ["relógio ou fuso voltou um dia", 4, "2026-12-29", 4],
  ])("%s", (_nome, streak, last, expected) => {
    expect(nextStreak(streak, last, "2026-12-28")).toBe(expected);
  });
});
