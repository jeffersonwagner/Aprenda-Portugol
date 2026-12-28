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

Nos flashcards, os programas são as soluções atuais. A solução original do
`facil-2` não compilava no Portugol Studio e foi corrigida. Com as soluções da
época, o resultado do `e24cd32` é 29 iguais em 39, mais essa que não compilava.

As correções do interpretador foram feitas a partir destes mesmos programas.
Por isso, a coluna "depois" mostra que as diferenças encontradas foram
resolvidas, e não é uma medida independente de fidelidade.

Os outros conjuntos procuram diferenças em pontos específicos da linguagem:

| Conjunto | Programas | O que testa | Diferenças em `8d45c14` |
|---|---|---|---|
| `licoes` | 33 | Códigos que aparecem nos exercícios | 0 |
| `referencia` | 21 | Parâmetros com `&` | 0 |
| `sondas-1` | 205 | Reais, vetores, globais, `limpa`, `pare` e outros | 23 |
| `sondas-2` | 82 | Combinações das correções, como constantes e conversões | 7 |

As principais diferenças que restam estão na etapa 5 do
[roadmap](../ROADMAP.md). `comparar.mjs` lista todas as que estes programas
encontram.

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
./verificacao/oficial.sh    # roda todos os programas (cerca de 2 minutos)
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
- `comparar.mjs`: roda os mesmos programas no app e compara.

## Limites

- Programas que usam `inclua biblioteca` ficam de fora: 12 dos 40 exemplos
  oficiais das sete pastas dedicadas à linguagem.
- Cada programa roda com um só conjunto de entradas.
- `programas/flashcards` e `programas/desafios` são cópias. Se o conteúdo do app
  mudar, elas precisam ser atualizadas.
