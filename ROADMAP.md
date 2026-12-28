# Roadmap

O que falta no Aprenda Portugol, na ordem sugerida. As etapas não têm prazo
definido. Atualizado em 28/12/2026.

## Já pronto

- [x] Trilha com 9 unidades, 26 lições e 94 exercícios
- [x] 40 flashcards na aba Praticar
- [x] Interpretador próprio, comparado com o núcleo oficial do Portugol Studio:
      saída idêntica nos 28 exemplos sem biblioteca, 40 flashcards e 9 desafios
- [x] Parâmetros por referência (`&`) em variáveis simples
- [x] Código de login e sincronização com o Neon, testado em uma cópia local
- [x] Licença MIT

## 1. Conta na nuvem

- [ ] Criar o banco `aprenda-portugol` no Neon (pelo painel da Vercel, plano
      Free, região São Paulo, com Auth ligado)
- [ ] Ativar a Data API e rodar `neon/schema.sql`
- [ ] Testar no Neon real: cadastro, login, sincronização e isolamento entre
      dois usuários
- [ ] Recuperação de senha
- [ ] Mostrar na tela se o progresso foi sincronizado ou se houve falha

## 2. Preparar a publicação

- [ ] Virar a sequência de dias à meia-noite local (hoje vira às 21h de Brasília,
      porque a data usada é UTC)
- [ ] Marcar a página como português (`lang="pt-BR"` no `index.html`)
- [ ] Atualizar `vite` e `react-router`, que têm avisos no `npm audit`
- [ ] Rodar testes, lint e build no GitHub Actions a cada envio
- [ ] Criar a branch `main` e defini-la como principal
- [ ] Escrever um aviso de privacidade (LGPD): quais dados a conta guarda, onde
      e como pedir a exclusão

## 3. Hospedagem na Vercel

O projeto ainda não tem hospedagem.

- [ ] Adicionar `vercel.json` com dois redirecionamentos internos (*rewrites*),
      nesta ordem:
  - `/neon-auth/*` para o endereço de login do Neon, sem o qual o login falha no
    Safari e no iPhone
  - as demais rotas para `/index.html`, para que links como `/praticar` abram
    direto
- [ ] Criar o projeto `aprenda-portugol` na Vercel, ligado a este repositório,
      com `main` como branch de produção
- [ ] Configurar `VITE_NEON_URL` e `VITE_NEON_AUTH_URL=/neon-auth`
- [ ] Fazer um deploy de teste (*preview*) e conferir as páginas
- [ ] Cadastrar o endereço do site nos *trusted domains* do Neon
- [ ] Publicar em produção
- [ ] Testar o site publicado no Android, no iPhone e no computador: lição,
      flashcards, cadastro, login e sincronização
- [ ] Desligar o acesso por `localhost` no login de produção
- [ ] Colocar o link do site no README
- [ ] Opcional: domínio próprio

## 4. Artigo

- [ ] Atualizar a tabela de resultados do interpretador
- [ ] Corrigir o trecho sobre redeclaração de variáveis e o número de exercícios
      por lição (são 5 ou 1)
- [ ] Definir se haverá avaliação com alunos, o que depende da etapa 3 e pode
      exigir aprovação de comitê de ética
- [ ] Citar o link do site e a versão exata do código usada no artigo

## 5. Interpretador mais fiel ao Portugol Studio

- [ ] Bibliotecas `Util`, `Texto` e `Matematica` (`inclua biblioteca`)
- [ ] Recusar o que o Portugol Studio recusa: variável não inicializada, `%` com
      `real`, `escolha` com tipos além de `inteiro` e `caracter`, tamanho de
      vetor vindo de variável
- [ ] Aceitar o que ele aceita: `+x`, `.5` e `5.`, bloco entre chaves dentro de
      `caso`, vetor declarado sem tamanho
- [ ] Limite de 32 bits do tipo `inteiro`

## 6. Conteúdo e experiência

- [ ] Unidade de recursão
- [ ] Unidade de textos, depois da biblioteca `Texto`
- [ ] Conquistas
- [ ] Sons e animações de acerto e erro
- [ ] Login com Google
