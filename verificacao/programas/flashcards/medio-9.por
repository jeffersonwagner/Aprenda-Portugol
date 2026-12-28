programa {
    funcao inicio() {
        cadeia palavras[4]
        
        escreva("Digite 4 palavras:\n")
        para (inteiro i = 0; i < 4; i++) {
            escreva("Palavra ", i + 1, ": ")
            leia(palavras[i])
        }
        
        escreva("\nPalavras na ordem original:\n")
        para (inteiro i = 0; i < 4; i++) {
            escreva(palavras[i], " ")
        }
        
        escreva("\n\nPalavras na ordem inversa:\n")
        para (inteiro i = 3; i >= 0; i--) {
            escreva(palavras[i], " ")
        }
    }
}