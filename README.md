# Aprenda Portugol

**Use agora: [aprenda-portugol.vercel.app](https://aprenda-portugol.vercel.app)**

Um curso gamificado, em lições curtas, para aprender lógica de programação com
**Portugol**, na sintaxe do [Portugol Studio](https://github.com/UNIVALI-LITE/Portugol-Studio)
(UNIVALI) — a mesma linguagem do Portugol Web Studio. Exercícios curtos e
interativos, tentativas limitadas, XP e sequência de dias. O progresso fica no
navegador e, com uma conta opcional, também na nuvem.

A sintaxe de cada exercício foi conferida contra exemplos reais do
repositório oficial do Portugol Studio, para ficar fiel ao que é ensinado
e executado nessas ferramentas.

## Conteúdo

11 unidades, 34 lições, 126 exercícios cobrindo:

1. **Primeiros Passos** — estrutura `programa { funcao inicio() { ... } }`, comentários
2. **Entrada e Saída** — variáveis, tipos (`inteiro`, `real`, `cadeia`, `caracter`, `logico`), `leia`/`escreva`
3. **Decisões** — `se (...) { } senao { }`, operadores relacionais (`==`, `!=`) e lógicos (`e`, `ou`, `nao`)
4. **Repetições** — `para (inteiro i = 1; i <= n; i++)`, `enquanto`, `faca...enquanto`
5. **Vetores** — declaração (`tipo nome[tamanho]`) e percorrimento — índices começam em **0**
6. **Funções** — `funcao tipo nome(...)` com `retorne`; funções sem tipo de retorno (o equivalente a "procedimento" em outros dialetos)
7. **Operadores Aritméticos** — precedência de `* / %` sobre `+ -`, parênteses, divisão inteira e módulo
8. **Escolha e Caso** — `escolha (...) { caso valor: ... pare ... caso contrario: ... }`
9. **Matrizes** — vetores bidimensionais (`tipo nome[linhas][colunas]`), laços aninhados e passagem por referência (`&`)
10. **Textos** — biblioteca `Texto` (`inclua biblioteca Texto --> tx`): tamanho, caracteres, busca, recorte e troca
11. **Recursão** — caso base, retorno recursivo (fatorial, somas, Fibonacci) e ordem das chamadas

Cada lição mistura quatro tipos de exercício: múltipla escolha, completar
código (fill-in-the-blank), ordenar blocos de código e um **desafio de
código aberto** ao final de cada unidade — um editor de verdade onde você
escreve o programa do zero e ele é executado por um interpretador de
Portugol Studio implementado neste projeto (`src/lib/portugol/`), com
saída de console e mensagens de erro reais.

## Boas-vindas

No primeiro acesso, antes do mural, uma tela de boas-vindas apresenta o app: para
que serve, para quem é, como funciona o mural de 34 azulejos e qual é a relação com
o Portugol Studio, que o app não substitui, com o link para o site oficial.
**Começar** leva à primeira lição, e **Pular**, ao mural.

A tela não pede cadastro e não altera o progresso. O navegador guarda que ela já foi
vista, e o item **Sobre** do menu a abre de novo. Ela não aparece para quem já tem
progresso salvo ou está conectado à conta.

## Praticar

Além das lições, a aba **Praticar** reúne modos de estudo livre,
sem afetar XP, sequência e tentativas das lições:

- **Flashcards** — 40 cards (fácil/médio/difícil) com enunciado, dica
  opcional, solução comentada e explicação. Vire a carta, avalie se
  acertou, acompanhe pontuação com bônus de sequência e veja quantos
  cards você já domina — tudo persistido em `localStorage`, então seu
  progresso sobrevive a um F5. Suporta teclado (espaço/enter vira, ← → 
  navega, 1/2 marca acertei/errei, H mostra a dica).

## Identidade visual

O app usa mecânicas de gamificação conhecidas, como lições curtas, pontos e
sequência de dias, com uma identidade própria, baseada em azulejos.

**Por que azulejos.** O Portugol é uma linguagem de programação com comandos em
português. O azulejo é um símbolo visual associado a Portugal e presente também
na arquitetura do Brasil, e por isso representa o idioma que dá nome à
linguagem. Um painel de azulejos ainda se forma como um curso: peça por peça, a
partir de unidades simples. Os desenhos são geométricos e originais, e não
reproduções de azulejos históricos.

**O que isso muda no uso:**

- **Mural:** o curso é um painel de 34 azulejos, um por lição. Cada lição
  concluída assenta a sua peça, e o painel mostra o que foi feito, qual é a
  próxima lição e o que falta.
- **Um desenho por unidade**, ligado ao assunto: o losango da condição em
  Decisões, arcos em Repetições, barras lado a lado em Vetores, linhas e colunas
  em Matrizes, peças uma dentro da outra em Recursão.
- **Faixa da lição:** uma fileira de azulejos se completa a cada exercício e
  mostra acertos e erros.
- **Comentário junto da resposta:** a explicação aparece ao lado do exercício.
- **Telas largas:** no computador, o mural e a lista de lições ficam lado a lado.

**Legibilidade e acessibilidade:**

- A paleta tem azul-cobalto, branco, amarelo para destaques e cor de tijolo para
  erros. Acerto é azul e erro é cor de tijolo, sem o par verde e vermelho, e um
  texto sempre diz se a resposta está certa.
- Os textos usam a fonte Gabarito, e os códigos, a Spline Sans Mono, de largura
  fixa.
- Há foco visível no teclado, nomes para leitores de tela e menos movimento para
  quem pede isso no aparelho. Uma auditoria automática com o axe-core 4.14.1,
  pelas regras WCAG 2.2 A e AA, não encontrou violações em 21 telas, cada uma nos
  tamanhos de celular e de computador. Ela não substitui um teste com pessoas com
  deficiência, que não foi feito.

Os desenhos ficam em `src/data/mural.ts`, e as cores e fontes, em `src/index.css`.

## Sons e animações

Acertos, erros e o fim de cada lição têm um som curto e uma animação. Os sons são
gerados pelo navegador (`src/lib/sound.ts`), sem arquivos de áudio. O botão 🔊, na
lição e nos flashcards, desliga os sons, e a escolha fica guardada no navegador. As
animações não aparecem se o aparelho estiver configurado para reduzir movimento.

## Conquistas

A aba **Conquistas** tem 17 metas: lições concluídas, lições com 3 estrelas,
desafios de código resolvidos, dias seguidos, XP e flashcards estudados. Ao ganhar uma, o app
avisa no fim da lição ou no próprio flashcard. Elas não são salvas à parte: saem
do progresso, então quem já usava o app recebe as que já tinha alcançado, em
qualquer aparelho com a mesma conta. Ficam em `src/data/achievements.ts`.

## Verificação do interpretador

O interpretador do app é comparado com o núcleo oficial do Portugol Studio: os dois
rodam os mesmos programas, com as mesmas entradas.

| Programas | Quantidade | Mesma saída | Recusados pelos dois | Diferentes |
|---|---|---|---|---|
| Exemplos, exercícios do app e testes escritos à mão | 1.602 | 945 | 657 | 0 |
| Aleatórios, com foco nos operadores bit a bit | 500 | 356 | 144 | 0 |

Boa parte dos 1.602 foi escrita para procurar diferenças e guiou as correções do
interpretador. Os 500 aleatórios foram gerados depois, com sementes fixas, e não
guiaram nenhuma correção. Para repetir a comparação deles, depois de `npm install`:

```bash
node verificacao/comparar.mjs aleatorios-bits
```

O gerador, as sementes, os limites conhecidos e como rodar de novo o Portugol Studio
estão em [`verificacao/README.md`](verificacao/README.md).

## Conta e progresso na nuvem

Sem nenhuma configuração, o app já funciona completo em **modo visitante**:
todo o progresso (lições e flashcards) fica salvo em `localStorage`, só
neste navegador. Se você quiser criar uma conta para acessar seu progresso
de qualquer aparelho, o app usa o [Neon](https://neon.com) (Postgres, login e
API de dados) como backend — não existe um servidor próprio deste projeto.

Para habilitar:

1. Crie um projeto gratuito no [Neon](https://neon.com) com o **Better Auth**
   e a **Data API** ativados.
2. No **SQL Editor** do painel, rode o conteúdo de `neon/schema.sql` deste
   repositório: ele cria as tabelas de progresso e as políticas de RLS (cada
   usuário só acessa os próprios dados). Depois, na página **Data API**,
   clique em **Refresh schema cache**.
3. Copie `.env.example` para `.env.local` e preencha `VITE_NEON_URL` com o
   host e o nome do banco, sem usuário e senha:
   `https://ep-exemplo.sa-east-1.aws.neon.tech/neondb`.

Sem essa variável, a tela de conta simplesmente avisa que a sincronização
não está configurada e o app segue em modo visitante — nada quebra.

Como a sincronização funciona:

- Antes de gravar, o app lê o que está na nuvem e junta com o que há no
  navegador: fica o melhor resultado de cada lição, o maior XP e a maior
  pontuação. Se a leitura falhar, nada é gravado, e a mudança sobe depois.
- O progresso feito como visitante passa para a primeira conta que entrar
  naquele navegador. Ao sair, o progresso da conta não aparece para o
  próximo usuário.
- A tela de conta mostra se o progresso já está na nuvem. Se houver falha, um
  ponto vermelho aparece no botão da conta.

Ao publicar o site:

- Cadastre o endereço dele em **trusted domains**, nas configurações do
  Better Auth; o Neon só aceita login a partir de `localhost` e desses endereços.
- O Safari e os navegadores do iPhone bloqueiam cookies de outro domínio,
  o que impede o login direto no Neon. Por isso o login passa pelo próprio site,
  em `/neon-auth/*`: defina `VITE_NEON_AUTH_URL=/neon-auth`. Na Vercel, isso já
  está pronto em `vercel.json` e `api/neon-auth.ts`. Em outra hospedagem, um
  redirecionamento interno só funciona se não enviar o cabeçalho
  `X-Forwarded-Host`, que o Neon recusa.
- O e-mail de recuperação de senha sai pelo remetente compartilhado do Neon.
  Em **Settings → Better Auth**, defina o nome do app e ligue **Revoke sessions
  on password reset**, para que trocar a senha desconecte os outros aparelhos.
- Não há confirmação de e-mail no cadastro.

## Rodando localmente

```bash
npm install
npm run dev
```

Abra `http://localhost:5173`.

Outros comandos:

```bash
npm run build    # build de produção em dist/
npm test         # 732 testes: interpretador, conteúdo, sincronização e boas-vindas (vitest)
npm run lint     # oxlint
npm run preview  # serve o build de produção localmente
```

## Stack

- React + TypeScript + Vite
- Tailwind CSS v4
- React Router
- Neon (Postgres, Better Auth e Data API) para conta e sincronização de progresso na
  nuvem — opcional; sem configurar, tudo funciona só com `localStorage`.

## Estrutura

```
src/
  data/            conteúdo das unidades/lições e dos flashcards
  components/      mural, azulejos, lista de lições, navegação, exercícios
  pages/           Boas-vindas, Home (mural e lições), Praticar (hub), Flashcards, Lição, Conta e Privacidade
  state/           auth, progresso das lições e dos flashcards (localStorage + Neon)
  lib/             cliente Neon, sincronização de progresso, correção de exercícios
  lib/portugol/    interpretador de Portugol Studio (lexer, parser, avaliador),
                   usado para rodar e corrigir os desafios de código aberto
neon/
  schema.sql       tabelas de progresso + políticas de RLS (rode no SQL Editor do Neon)
verificacao/       comparação do interpretador com o núcleo oficial do Portugol Studio
```

## Créditos e referências

Este é um projeto de estudo independente, sem vínculo oficial com a
UNIVALI. A sintaxe usada em todos os exercícios foi cuidadosamente
alinhada com o **Portugol Studio**, ambiente de programação didática
desenvolvido pelo Laboratório de Inovação Tecnológica na Educação (LITE)
da Universidade do Vale do Itajaí (UNIVALI) — a mesma linguagem/compilador
usado pelo Portugol Web Studio. Cada trecho de código deste app foi
conferido contra exemplos reais do repositório oficial do projeto, para
não introduzir sintaxe inventada:

- Portugol Studio: <https://github.com/UNIVALI-LITE/Portugol-Studio>
- Site oficial: <https://univali-lite.github.io/Portugol-Studio/>
- Exemplos de referência consultados: <https://github.com/UNIVALI-LITE-BACKUP/Portugol-Studio-Recursos>
  (exemplos originais de autoria de Giordana Maria da Costa Valle e Carlos
  Alexandre Krueger, UNIVALI, 2013)

Se você for citar este material em um trabalho acadêmico, a referência
correta para a ferramenta/linguagem é o próprio Portugol Studio, por
exemplo:

> UNIVALI — Laboratório de Inovação Tecnológica na Educação (LITE).
> **Portugol Studio**. Itajaí: UNIVALI. Disponível em:
> <https://univali-lite.github.io/Portugol-Studio/>.

Os 40 flashcards da aba Praticar têm origem no projeto
[Portugol Flash Cards](https://github.com/jeffersonwagner/portugol-flash-cards),
do mesmo autor deste repositório, com conteúdo revisado e integrado à
interface e ao sistema de progresso deste app.

## Licença

Distribuído sob a licença MIT. Veja o arquivo [LICENSE](LICENSE).

## Próximos passos

Veja o [ROADMAP](ROADMAP.md).
