programa {
    funcao inicio() {
        inteiro numero, soma = 0, contador = 0
        
        escreva("Digite números para somar (0 para parar):\n")
        escreva("Número: ")
        leia(numero)
        
        enquanto (numero != 0) {
            soma = soma + numero
            contador++
            escreva("Número: ")
            leia(numero)
        }
        
        escreva("\nTotal de números digitados: ", contador)
        escreva("\nSoma total: ", soma)
        se (contador > 0) {
            escreva("\nMédia: ", soma / contador)
        }
    }
}