programa {
    funcao inicio() {
        inteiro vetor[7]
        inteiro menor_indice, temp
        
        escreva("Digite 7 números para ordenar:\n")
        para (inteiro i = 0; i < 7; i++) {
            escreva("Número ", i + 1, ": ")
            leia(vetor[i])
        }
        
        escreva("\nVetor original: ")
        para (inteiro i = 0; i < 7; i++) {
            escreva(vetor[i], " ")
        }
        
        // Selection Sort
        para (inteiro i = 0; i < 6; i++) {
            menor_indice = i
            
            // Encontra o menor elemento no restante do vetor
            para (inteiro j = i + 1; j < 7; j++) {
                se (vetor[j] < vetor[menor_indice]) {
                    menor_indice = j
                }
            }
            
            // Troca o menor elemento com o elemento atual
            se (menor_indice != i) {
                temp = vetor[i]
                vetor[i] = vetor[menor_indice]
                vetor[menor_indice] = temp
            }
        }
        
        escreva("\nVetor ordenado: ")
        para (inteiro i = 0; i < 7; i++) {
            escreva(vetor[i], " ")
        }
    }
}