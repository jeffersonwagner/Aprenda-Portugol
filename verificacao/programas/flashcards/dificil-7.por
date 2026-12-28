programa {
    funcao inicio() {
        inteiro matriz[4][4]
        inteiro soma_principal = 0, soma_secundaria = 0
        
        escreva("=== MATRIZ 4x4 ===\n")
        para (inteiro i = 0; i < 4; i++) {
            para (inteiro j = 0; j < 4; j++) {
                escreva("Elemento [", i, "][", j, "]: ")
                leia(matriz[i][j])
            }
        }
        
        escreva("\n=== MATRIZ COMPLETA ===\n")
        para (inteiro i = 0; i < 4; i++) {
            para (inteiro j = 0; j < 4; j++) {
                escreva(matriz[i][j], "\t")
            }
            escreva("\n")
        }
        
        // Calculando as diagonais
        para (inteiro i = 0; i < 4; i++) {
            soma_principal = soma_principal + matriz[i][i]
            soma_secundaria = soma_secundaria + matriz[i][3 - i]
        }
        
        escreva("\n=== RESULTADOS ===\n")
        escreva("Diagonal principal: ")
        para (inteiro i = 0; i < 4; i++) {
            escreva(matriz[i][i], " ")
        }
        escreva("\nSoma diagonal principal: ", soma_principal)
        
        escreva("\n\nDiagonal secundária: ")
        para (inteiro i = 0; i < 4; i++) {
            escreva(matriz[i][3 - i], " ")
        }
        escreva("\nSoma diagonal secundária: ", soma_secundaria)
    }
}