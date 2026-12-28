programa {
    funcao logico validar_numero(inteiro num) {
        se (num >= 1 e num <= 100) {
            retorne verdadeiro
        } senao {
            retorne falso
        }
    }
    
    funcao inicio() {
        inteiro numero
        
        faca {
            escreva("Digite um número entre 1 e 100: ")
            leia(numero)
            
            se (validar_numero(numero)) {
                escreva("Número válido: ", numero, "\n")
                pare
            } senao {
                escreva("Número inválido! Tente novamente.\n")
            }
        } enquanto (verdadeiro)
        
        escreva("Obrigado por usar o programa!")
    }
}