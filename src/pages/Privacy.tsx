import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";

const CONTACT_URL = "https://github.com/jeffersonwagner/Aprenda-Portugol/issues";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-6">
      <h2 className="mb-2 text-lg font-extrabold text-slate-800">{title}</h2>
      <div className="flex flex-col gap-2 text-slate-600">{children}</div>
    </section>
  );
}

export default function Privacy() {
  const navigate = useNavigate();

  return (
    <div className="mx-auto min-h-svh max-w-md bg-slate-50 px-6 py-6">
      <button
        type="button"
        onClick={() => navigate("/conta")}
        className="mb-6 text-2xl text-slate-400 hover:text-slate-600"
        aria-label="Voltar"
      >
        ✕
      </button>
      <h1 className="mb-1 text-2xl font-extrabold text-slate-800">Privacidade</h1>
      <p className="mb-6 text-sm text-slate-500">Atualizado em 28/12/2026.</p>

      <Section title="Sem conta">
        <p>
          Você pode usar o app inteiro sem conta. Seu progresso fica só neste navegador, e apagar os
          dados do site apaga o progresso.
        </p>
      </Section>

      <Section title="Com conta">
        <p>Se você criar uma conta, guardamos:</p>
        <ul className="list-disc pl-5">
          <li>seu e-mail e sua senha, que é armazenada de forma cifrada e não pode ser lida;</li>
          <li>
            seu progresso: XP, sequência de dias, data da última lição, resultado das lições e dos
            flashcards;
          </li>
          <li>dados técnicos de cada login, como endereço IP e tipo de navegador.</li>
        </ul>
        <p>
          Usamos esses dados apenas para o login e para levar seu progresso a outros aparelhos. Não há
          publicidade nem venda de dados.
        </p>
      </Section>

      <Section title="Quem mais recebe dados">
        <p>
          As contas e o progresso ficam no Neon, serviço de banco de dados e login. As fontes do texto
          vêm do Google Fonts, que recebe o endereço IP do seu aparelho ao carregar a página.
        </p>
      </Section>

      <Section title="Cookies">
        <p>
          Só usamos os cookies necessários para manter você conectado, e apenas se você entrar em uma
          conta.
        </p>
      </Section>

      <Section title="Seus direitos">
        <p>
          Pela LGPD, você pode pedir para ver, corrigir ou excluir seus dados. Excluir a conta também
          exclui o progresso guardado na nuvem.
        </p>
        <p>
          Para pedir, abra uma solicitação na{" "}
          <a href={CONTACT_URL} target="_blank" rel="noreferrer" className="font-semibold text-brand-indigo underline">
            página do projeto no GitHub
          </a>
          . Ela é pública: não escreva seu e-mail nem outros dados pessoais ali. Combinaremos um meio
          privado para confirmar que a conta é sua.
        </p>
      </Section>
    </div>
  );
}
