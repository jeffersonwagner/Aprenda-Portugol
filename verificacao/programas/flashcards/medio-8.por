programa {
    funcao inicio() {
        inteiro numeros[8]
        inteiro pares = 0, impares = 0
        
        escreva("Digite 8 números:\n")
        para (inteiro i = 0; i < 8; i++) {
            escreva("Número ", i + 1, ": ")
            leia(numeros[i])
            
            se (numeros[i] % 2 == 0) {
                pares++
            } senao {
                impares++
            }
        }
        
        escreva("\n=== RESULTADO ===\n")
        escreva("Números pares: ", pares, "\n")
        escreva("Números ímpares: ", impares, "\n")
        escreva("Total: ", pares + impares, " números")
    }
}