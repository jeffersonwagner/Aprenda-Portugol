programa {
    funcao inicio() {
        inteiro vetor[6]
        inteiro temp, trocas
        
        escreva("Digite 6 números para ordenar:\n")
        para (inteiro i = 0; i < 6; i++) {
            escreva("Número ", i + 1, ": ")
            leia(vetor[i])
        }
        
        escreva("\nVetor original: ")
        para (inteiro i = 0; i < 6; i++) {
            escreva(vetor[i], " ")
        }
        
        // Bubble Sort
        para (inteiro i = 0; i < 5; i++) {
            trocas = 0
            para (inteiro j = 0; j < 5 - i; j++) {
                se (vetor[j] > vetor[j + 1]) {
                    temp = vetor[j]
                    vetor[j] = vetor[j + 1]
                    vetor[j + 1] = temp
                    trocas++
                }
            }
            se (trocas == 0) pare // Otimização: se não houve trocas, já está ordenado
        }
        
        escreva("\nVetor ordenado: ")
        para (inteiro i = 0; i < 6; i++) {
            escreva(vetor[i], " ")
        }
    }
}