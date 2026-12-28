programa {
    funcao inicio() {
        inteiro numero
        escreva("Digite um número para ver sua tabuada: ")
        leia(numero)
        
        escreva("\n=== TABUADA DO ", numero, " ===\n")
        para (inteiro i = 1; i <= 10; i++) {
            escreva(numero, " x ", i, " = ", numero * i, "\n")
        }
    }
}