# Roadmap

O que falta no Aprenda Portugol, na ordem sugerida. As etapas não têm prazo
definido. Atualizado em 01/01/2027.

## Já pronto

- [x] Mural com 11 unidades, 34 lições e 126 exercícios
- [x] 40 flashcards na aba Praticar
- [x] Interpretador próprio, comparado com o núcleo oficial do Portugol Studio em
      2.102 programas, 500 deles aleatórios, sem diferença conhecida
- [x] Scripts e programas da comparação publicados em `verificacao/`
- [x] Parâmetros por referência (`&`) em variáveis simples
- [x] Código de login e sincronização com o Neon
- [x] Licença MIT

## 1. Conta na nuvem

- [x] Criar o banco `aprenda-portugol` no Neon (São Paulo, plano Free)
- [x] Ativar a Data API e rodar `neon/schema.sql`
- [x] Testar no Neon real: cadastro, login, sincronização e isolamento entre
      dois usuários
- [x] Recuperação de senha
- [x] Mostrar na tela se o progresso foi sincronizado ou se houve falha

## 2. Preparar a publicação

- [x] Virar a sequência de dias à meia-noite local (antes virava às 21h de
      Brasília)
- [x] Marcar a página como português
- [x] Atualizar `vite` e `react-router`, que tinham avisos no `npm audit`
- [x] Rodar lint, testes e build no GitHub Actions a cada envio
- [x] Criar a branch `main` e defini-la como principal
- [x] Escrever um aviso de privacidade (`/privacidade`)
- [x] Definir um contato para pedidos sobre dados pessoais

## 3. Hospedagem na Vercel

No ar em [aprenda-portugol.vercel.app](https://aprenda-portugol.vercel.app).

- [x] Passar o login pelo próprio site (`/neon-auth`), sem o que ele falha no
      Safari e no iPhone, e abrir links como `/praticar` direto
- [x] Criar o projeto `aprenda-portugol` na Vercel
- [x] Configurar `VITE_NEON_URL` e `VITE_NEON_AUTH_URL=/neon-auth`
- [x] Cadastrar o endereço do site nos *trusted domains* do Neon
- [x] Testar a versão fechada: páginas, cadastro, login e sincronização
- [x] Ligar o projeto ao GitHub, para cada envio à `main` atualizar o site
- [x] Publicar em produção
- [ ] Testar o site publicado no Android, no iPhone e no computador: lição, sons,
      flashcards, cadastro, login e sincronização
- [ ] Receber de verdade o e-mail de recuperação de senha e conferir se não cai
      no spam
- [ ] Testar a caixa de entrada do e-mail de contato da página de privacidade
- [ ] Desligar o acesso por `localhost` no login de produção, depois dos testes de
      conta
- [x] Colocar o link do site no README
- [ ] Opcional: domínio próprio

## 4. Artigo

- [ ] Conferir a tabela de resultados do interpretador: 1.602 programas e mais 500
      aleatórios
- [ ] Conferir o trecho sobre redeclaração de variáveis e o número de exercícios
      por lição (são 5 ou 1)
- [ ] Definir se haverá avaliação com alunos, o que depende da etapa 3 e pode
      exigir aprovação de comitê de ética
- [ ] Citar o link do site e a versão exata do código usada no artigo
- [ ] Refazer as capturas de tela que mostram o menu sem o item "Sobre"
- [ ] Criar uma cópia anonimizada do repositório e citar o link dela durante a
      revisão
- [ ] Depois da revisão, devolver os créditos à licença e ao README

## 5. Interpretador mais fiel ao Portugol Studio

- [x] Bibliotecas `Util`, `Texto` e `Matematica` (`inclua biblioteca`)
- [x] Biblioteca `Tipos` (conversões, como `cadeia_para_inteiro`)
- [x] Operadores bit a bit e números em hexadecimal (`0xFF`)
- [x] Recusar o que o Portugol Studio recusa: variável não inicializada, `%` com
      `real`, `escolha` com tipos além de `inteiro` e `caracter`, tamanho de
      vetor vindo de variável, mistura de tipos, função sem `retorne` garantido
- [x] Aceitar o que ele aceita: `+x`, `.5` e `5.`, bloco entre chaves dentro de
      `caso`, vetor declarado sem tamanho, `+=`, `++x`, `leia(a, b)`
- [x] Limite de 32 bits do tipo `inteiro`

## 6. Conteúdo e experiência

- [x] Unidade de recursão
- [x] Unidade de textos, com a biblioteca `Texto`
- [x] Conquistas
- [x] Conquistas por sequência de dias
- [x] Sons e animações de acerto e erro
- [x] Identidade visual própria, baseada em azulejos
- [x] Tela de boas-vindas, com o item "Sobre" no menu
- [x] Auditoria automática de acessibilidade (WCAG 2.2 A e AA) sem violações
- [ ] Login com Google (adiado)
