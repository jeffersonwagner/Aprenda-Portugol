// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import App from "../App";
import AuthGate from "../components/AuthGate";
import { lessons } from "../data/lessons";
import { AuthProvider } from "../state/auth";
import { FlashcardsProgressProvider } from "../state/flashcardsProgress";
import { ProgressProvider } from "../state/progress";

const PROGRESS_KEY = "aprenda-portugol:progress";

async function openApp(path = "/") {
  render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <AuthGate>
          <ProgressProvider>
            <FlashcardsProgressProvider>
              <App />
            </FlashcardsProgressProvider>
          </ProgressProvider>
        </AuthGate>
      </AuthProvider>
    </MemoryRouter>
  );
  await screen.findAllByRole("heading", { level: 1 });
}

const welcome = () => screen.queryByRole("heading", { name: "Boas-vindas ao Aprenda Portugol" });
const mural = () => screen.queryByRole("img", { name: /^Mural com \d+ de 34 peças assentadas$/ });
const click = (name: string) => fireEvent.click(screen.getByRole("link", { name }));

beforeEach(() => localStorage.clear());
afterEach(cleanup);

describe("tela de boas-vindas", () => {
  it("aparece no primeiro acesso, antes do mural", async () => {
    await openApp();
    expect(welcome()).not.toBeNull();
    expect(mural()).toBeNull();
  });

  it("Começar leva à primeira lição, e a tela não aparece mais", async () => {
    await openApp();
    click("Começar");
    expect(screen.queryByText(lessons[0].title)).not.toBeNull();
    expect(screen.queryByRole("heading", { name: lessons[0].exercises[0].prompt })).not.toBeNull();

    cleanup();
    await openApp();
    expect(welcome()).toBeNull();
    expect(mural()).not.toBeNull();
  });

  it("Pular leva ao mural, e a tela não aparece mais", async () => {
    await openApp();
    click("Pular");
    expect(welcome()).toBeNull();
    expect(mural()).not.toBeNull();

    cleanup();
    await openApp();
    expect(welcome()).toBeNull();
    expect(mural()).not.toBeNull();
  });

  it("Sobre abre a tela de novo, com a volta ao mural", async () => {
    await openApp();
    click("Pular");
    fireEvent.click(screen.getAllByRole("link", { name: "Sobre" })[0]);
    expect(welcome()).not.toBeNull();
    click("Voltar ao mural");
    expect(mural()).not.toBeNull();
  });

  it("não aparece para quem já tem progresso, nem altera o que está salvo", async () => {
    const saved = JSON.stringify({
      xp: 70,
      streak: 1,
      bestStreak: 1,
      lastActiveDate: "2026-12-30",
      lessonProgress: { [lessons[0].id]: { completed: true, stars: 3, bestScore: 1 } },
    });
    localStorage.setItem(PROGRESS_KEY, saved);
    await openApp();
    expect(welcome()).toBeNull();

    fireEvent.click(screen.getAllByRole("link", { name: "Sobre" })[0]);
    click("Continuar");
    expect(screen.queryByText(lessons[1].title)).not.toBeNull();
    expect(localStorage.getItem(PROGRESS_KEY)).toBe(saved);
  });

  it("no primeiro acesso, não grava progresso nenhum", async () => {
    await openApp();
    click("Pular");
    expect(localStorage.getItem(PROGRESS_KEY)).toBeNull();
  });

  it("aponta para o site oficial do Portugol Studio", async () => {
    await openApp();
    expect(screen.getByRole("link", { name: /Portugol Studio/ }).getAttribute("href")).toBe(
      "https://univali-lite.github.io/Portugol-Studio/"
    );
  });
});
