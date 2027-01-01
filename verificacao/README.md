# Verificação do interpretador

Compara o interpretador do app (`src/lib/portugol/`) com o núcleo oficial do
[Portugol Studio](https://github.com/UNIVALI-LITE/Portugol-Studio), da UNIVALI.
Os dois rodam os mesmos programas, com as mesmas entradas, e as saídas são
comparadas.

O gabarito é o commit `5640a2e` do Portugol Studio (19/08/2022), compilado sem
mudanças.

## Resultados

| Conjunto | Programas | `e24cd32` (antes) | `8d45c14` (depois) |
|---|---|---|---|
| Exemplos oficiais sem biblioteca | 28 | 15 iguais | 28 iguais |
| Soluções dos flashcards | 40 | 30 iguais | 40 iguais |
| Desafios de código | 9 | 9 iguais | 9 iguais |

"Igual" é a mesma saída, linha a linha, sem contar espaços nas pontas. É o
critério que corrige os desafios no app. Em todos os casos acima, a saída também
é igual caractere por caractere.

Com as bibliotecas `Matematica`, `Texto` e `Util`, a versão `f7b5e14` também roda
os outros 12 exemplos oficiais das mesmas pastas. Em 7 deles a saída é igual,
caractere por caractere. Os 5 que sorteiam números mudam a cada execução e não
entram na comparação automática; numa conferência à parte, a saída teve o mesmo
formato, trocando só os números.

Dos 28 exemplos oficiais que usam a biblioteca `Tipos`, 24 também precisam de
`Graficos` e de outras bibliotecas que o app não tem, e 2 não compilam nem no
Portugol Studio. Os outros 2 têm a saída igual, caractere por caractere.

Nos flashcards, os programas são as soluções atuais. A solução original do
`facil-2` não compilava no Portugol Studio e foi corrigida. Com as soluções da
época, o resultado do `e24cd32` é 29 iguais em 39, mais essa que não compilava.

As correções do interpretador foram feitas a partir destes mesmos programas.
Por isso, a coluna "depois" mostra que as diferenças encontradas foram
resolvidas, e não é uma medida independente de fidelidade.

Os outros conjuntos procuram diferenças em pontos específicos da linguagem:

| Conjunto | Programas | O que testa | Diferenças em `8d45c14` | Diferenças em `8bc2794` |
|---|---|---|---|---|
| `licoes` | 33 | Códigos que aparecem nos exercícios | 0 | 0 |
| `referencia` | 21 | Parâmetros com `&` | 0 | 0 |
| `sondas-1` | 205 | Reais, vetores, globais, `limpa`, `pare` e outros | 23 | 0 |
| `sondas-2` | 82 | Combinações das correções, como constantes e conversões | 7 | 0 |
| `sondas-3` | 280 | Tipos, inteiros de 32 bits, variável sem valor, `escolha`, tamanho de vetor | 167 | 0 |
| `sondas-4` | 264 | Caminhos sem valor ou sem `retorne`, cadeias, caracteres, `&`, operadores compostos | 119 | 0 |
| `sondas-5` | 91 | Combinações dos itens de `sondas-3` e `sondas-4` | 31 | 0 |
| `sondas-6` | 52 | Real em função ou global `inteiro`, chamadas dentro de `caso` | 22 | 0 |
| `sondas-7` | 229 | Operadores bit a bit, números em hexadecimal, tamanho de vetor numa conta | 107 | 0 |
| `bibliotecas` | 138 | `Matematica`, `Texto`, `Util` e `inclua biblioteca` | 80 | 0 |
| `biblioteca-tipos` | 77 | `Tipos`: cada função, com textos válidos, inválidos e fora do limite | 64 | 0 |
| `unidade-textos` | 26 | Trechos da unidade Textos, com as alternativas certas e as erradas | 19 | 0 |
| `unidade-recursao` | 18 | Trechos da unidade Recursão, com as alternativas certas e as erradas | 0 | 0 |

Aqui, "sem diferença" é mostrar a mesma saída ou recusar o programa junto com o
Portugol Studio. O texto das mensagens de erro não é comparado.

Os conjuntos de `sondas-3` em diante foram escritos para procurar diferenças e
depois guiaram as correções. Por isso, o número alto em `8d45c14` não representa
programas comuns, e o zero em `8bc2794` não é uma medida independente.

### Programas aleatórios

O conjunto `aleatorios-bits` tem 500 programas gerados por
[`gerar-aleatorios.mjs`](gerar-aleatorios.mjs), que mistura os operadores bit a bit com
contas, comparações, atribuições, `se`, `escolha`, vetores, textos e funções. São 100
programas para cada semente: 11, 62, 93, 124 e 155.

| Resultado | Programas |
|---|---|
| Mesma saída, caractere por caractere | 356 |
| Recusados pelos dois | 144 |
| Diferentes | 0 |

Dos 356, 4 param nos dois com erro durante a execução, como divisão por zero. Os
recusados são esperados: o gerador cria de propósito algumas expressões inválidas, como
`a & 1 == 0`.

Estes programas foram gerados depois que os operadores ficaram prontos e não guiaram
nenhuma correção. Mesmo assim, cobrem só as construções que o gerador conhece.

```bash
node verificacao/gerar-aleatorios.mjs            # gera os mesmos 500 programas
./verificacao/oficial.sh aleatorios-bits         # opcional: saídas do Portugol Studio (uns 4 minutos)
node verificacao/comparar.mjs aleatorios-bits    # compara com o app
```

Não resta diferença conhecida nestes conjuntos. As que o app ainda tem estão em
[Limites](#limites).

### Comportamentos do Portugol Studio que surpreendem

O app repete estes casos de propósito, para dar o mesmo resultado:

- `x *= 1 + 1` calcula `x * 1 + 1`. Para multiplicar por 2, use `x *= (1 + 1)`.
- `a - 1 + "x"` é recusado; `(a - 1) + "x"` funciona.
- `escreva('a' + 'b')` mostra `195`, a soma dos códigos dos caracteres.
- `"b: " + verdadeiro` resulta em `b: true`.
- `'\n'` é só uma barra invertida. Para pular linha, use `"\n"`.
- `inteiro v[5 - 2]` é recusado, mas `inteiro v[5 + 2]` funciona.
- `inteiro v[1 << 3]` cria um vetor de 8 posições, mas só aceita 6 valores entre
  chaves, porque a conferência troca os lados da conta (`3 << 1`).
- `a & 1 == 0` é recusado; `(a & 1) == 0` funciona.
- Um número em hexadecimal tem no máximo 6 dígitos: `0xFFFFFF` funciona, e
  `0xFFFFFFFF` é recusado.
- `escreva(~f(4))` é recusado se `f` não for chamada também fora de um `~`.
- Numa função `inteiro`, `retorne x * 3` com `x = 2.5` devolve 6, porque só o `x`
  é convertido. Para devolver 7, use `retorne (x * 3)`.
- Uma variável passada por `&` é uma só para todas as chamadas da função, o que
  muda o resultado em funções recursivas.

## Repetir a comparação

Na raiz do projeto, com Node.js 22 ou mais novo, depois de `npm install`:

```bash
node verificacao/comparar.mjs                    # código atual
node verificacao/comparar.mjs --versao e24cd32   # interpretador de outro commit
node verificacao/comparar.mjs sondas-1           # só um conjunto
```

As saídas do núcleo oficial já estão em `resultados/`. Os exemplos oficiais não
são copiados para este repositório: para incluí-los na comparação, rode antes o
`preparar.sh`.

## Gerar de novo as saídas oficiais

Precisa de git, Java (JDK) e Maven. Foi testado no Linux com Java 21.

```bash
./verificacao/preparar.sh   # baixa e compila o Portugol Studio, copia os exemplos
./verificacao/oficial.sh    # roda todos os programas (cerca de 10 minutos)
```

Algumas mensagens de erro do Portugol Studio trazem um valor de exemplo
sorteado, então o texto delas muda a cada execução.

## Arquivos

- `programas/`: os programas de cada conjunto. `NOME.in` guarda as entradas de
  `NOME.por`. Sem esse arquivo, cada leitura recebe um valor fixo do tipo pedido
  (inteiros 7, 3, 10, 4, 0 e -1, em ciclo), até 40 leituras.
- `resultados/`: uma linha por programa, com a saída do núcleo oficial (`saida`),
  as entradas lidas (`lidos`) e os erros de compilação (`erros`).
- `Lote.java`: roda uma pasta de programas no núcleo oficial.
- `gerar-aleatorios.mjs`: gera os programas de `aleatorios-bits`.
- `comparar.mjs`: roda os mesmos programas no app e compara.

## Limites

- As outras bibliotecas, como `Graficos` e `Teclado`, não existem no app. Um programa
  pode incluí-las, mas não usá-las.
- Em `potencia`, `raiz`, `logaritmo`, `seno`, `cosseno` e `tangente`, o último dos
  16 ou 17 dígitos pode ser diferente, porque o navegador e o Java calculam de
  formas diferentes. Num teste com valores variados, isso aconteceu em cerca de 6%
  das contas, mas não na raiz quadrada. `arredondar` esconde a diferença.
- `cadeia_para_inteiro` só lê algarismos de 0 a 9. O Portugol Studio também aceita
  os de outros alfabetos, como o árabe.
- `aguarde` não faz o app esperar; o tempo só é somado a `tempo_decorrido`.
- Uma função recursiva aguenta menos chamadas encadeadas no app: cerca de 900 no
  Chromium, contra mais de 5.000 no Portugol Studio. Depois disso, o app para com
  estouro de pilha, mesmo que a função tenha caso base.
- Na unidade Recursão, quatro trechos sem fim escrevem na tela e ficam fora da
  comparação, porque cada programa para numa profundidade diferente. Os dois param
  com estouro de pilha.
- Cada programa roda com um só conjunto de entradas.
- `programas/flashcards` e `programas/desafios` são cópias. Se o conteúdo do app
  mudar, elas precisam ser atualizadas.
