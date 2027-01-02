import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { buttonClass } from "../components/Button";
import Tile, { SignatureTile } from "../components/Tile";
import { lessons } from "../data/lessons";
import { muralPieces } from "../data/mural";
import { useProgress } from "../state/progress";
import { welcome } from "../state/welcome";

const COMPLETE_MURAL = muralPieces(
  Object.fromEntries(lessons.map(({ id }) => [id, { completed: true, stars: 3, bestScore: 1 }]))
);

function Item({ unitId, title, children }: { unitId: string; title: string; children: ReactNode }) {
  return (
    <li className="flex gap-4">
      <Tile unitId={unitId} state="done" className="mt-1 h-10 w-10 shrink-0" />
      <div>
        <h2 className="font-bold">{title}</h2>
        <p className="text-soft">{children}</p>
      </div>
    </li>
  );
}

/** Apresenta o app: no primeiro acesso, antes do mural, e depois pelo item "Sobre". */
export default function Welcome({ firstVisit = false }: { firstVisit?: boolean }) {
  const { lessonProgress } = useProgress().state;
  const next = lessons.find(({ id }) => !lessonProgress[id]?.completed);

  return (
    <main className="mx-auto max-w-6xl pb-8 lg:grid lg:grid-cols-2 lg:items-center lg:gap-14 lg:px-6 lg:pt-8">
      {/* O mural completo, como vai ficar. No celular, só as duas primeiras fileiras */}
      <div aria-hidden className="mx-auto grid max-w-xl grid-cols-7 lg:mx-0 lg:max-w-none">
        {COMPLETE_MURAL.map(({ lesson, unit, turn, inverted }, i) => (
          <div
            key={lesson.id}
            className={`${i < 14 ? "" : "max-lg:hidden"} ${firstVisit ? "motion-safe:animate-pop" : ""}`}
            style={{ animationDelay: `${i * 25}ms` }}
          >
            <Tile unitId={unit.id} state="done" turn={turn} inverted={inverted} />
          </div>
        ))}
        <SignatureTile className="w-full max-lg:hidden" />
      </div>

      <div className="mx-auto max-w-xl px-4 pt-6 sm:px-6 lg:mx-0 lg:px-0 lg:pt-0">
        <h1 className="text-3xl leading-tight font-extrabold text-balance lg:text-4xl">Boas-vindas ao Aprenda Portugol</h1>
        <p className="mt-2 text-soft">
          Pratique lógica de programação em Portugol com lições curtas, exercícios e desafios de código corrigidos na
          hora.
        </p>

        <div className="mt-5 flex gap-3">
          {next && (
            <Link to={`/licao/${next.id}`} onClick={welcome.markSeen} className={`${buttonClass()} flex-1`}>
              {next === lessons[0] ? "Começar" : "Continuar"}
            </Link>
          )}
          <Link to="/" onClick={welcome.markSeen} className={`${buttonClass("secondary")} ${next ? "" : "flex-1"}`}>
            {firstVisit ? "Pular" : "Voltar ao mural"}
          </Link>
        </div>

        <ul className="mt-8 flex flex-col gap-5">
          <Item unitId="primeiros-passos" title="Para quem está começando">
            Iniciantes em programação e estudantes de disciplinas que usam o Portugol Studio.
          </Item>
          <Item unitId="matrizes" title={`Um mural de ${lessons.length} azulejos`}>
            Há um azulejo por lição, e o mural se completa conforme você avança.
          </Item>
          <Item unitId="decisoes" title="A mesma sintaxe do Portugol Studio">
            O app não substitui esse ambiente, desenvolvido na UNIVALI. Os programas feitos aqui podem continuar lá:{" "}
            <a
              href="https://univali-lite.github.io/Portugol-Studio/"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-cobalt underline hover:text-night"
            >
              site oficial do Portugol Studio
            </a>
            .
          </Item>
          <Item unitId="recursao" title="Sem cadastro">
            Seu progresso fica salvo neste navegador, e a conta é opcional.
          </Item>
        </ul>
      </div>
    </main>
  );
}
