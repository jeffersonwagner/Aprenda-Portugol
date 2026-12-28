programa {
    funcao inicio() {
        inteiro numeros[5]
        
        escreva("Digite 5 números:\n")
        para (inteiro i = 0; i < 5; i++) {
            escreva("Número ", i + 1, ": ")
            leia(numeros[i])
        }
        
        escreva("\nNúmeros digitados:\n")
        para (inteiro i = 0; i < 5; i++) {
            escreva("Posição ", i, ": ", numeros[i], "\n")
        }
    }
}