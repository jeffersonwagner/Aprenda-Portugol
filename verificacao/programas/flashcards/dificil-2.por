programa {
    funcao inicio() {
        inteiro matriz[3][3]
        inteiro soma_linha
        
        escreva("=== PREENCHIMENTO DA MATRIZ 3x3 ===\n")
        para (inteiro i = 0; i < 3; i++) {
            para (inteiro j = 0; j < 3; j++) {
                escreva("Elemento [", i, "][", j, "]: ")
                leia(matriz[i][j])
            }
        }
        
        escreva("\n=== MATRIZ COMPLETA ===\n")
        para (inteiro i = 0; i < 3; i++) {
            para (inteiro j = 0; j < 3; j++) {
                escreva(matriz[i][j], "\t")
            }
            escreva("\n")
        }
        
        escreva("\n=== SOMA DAS LINHAS ===\n")
        para (inteiro i = 0; i < 3; i++) {
            soma_linha = 0
            para (inteiro j = 0; j < 3; j++) {
                soma_linha = soma_linha + matriz[i][j]
            }
            escreva("Linha ", i + 1, ": ", soma_linha, "\n")
        }
    }
}