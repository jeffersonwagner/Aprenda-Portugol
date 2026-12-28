programa {
    funcao inicio() {
        inteiro numeros[6]
        inteiro maior, menor
        
        escreva("Digite 6 números:\n")
        para (inteiro i = 0; i < 6; i++) {
            escreva("Número ", i + 1, ": ")
            leia(numeros[i])
        }
        
        maior = numeros[0]
        menor = numeros[0]
        
        para (inteiro i = 1; i < 6; i++) {
            se (numeros[i] > maior) {
                maior = numeros[i]
            }
            se (numeros[i] < menor) {
                menor = numeros[i]
            }
        }
        
        escreva("\nMaior número: ", maior)
        escreva("\nMenor número: ", menor)
        escreva("\nDiferença: ", maior - menor)
    }
}