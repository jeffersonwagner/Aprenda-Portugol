programa {
    funcao inicio() {
        inteiro numeros[5] = {10, 25, 30, 45, 50}
        inteiro procurar, posicao = -1
        
        escreva("Vetor: 10, 25, 30, 45, 50\n")
        escreva("Digite o número a procurar: ")
        leia(procurar)
        
        para (inteiro i = 0; i < 5; i++) {
            se (numeros[i] == procurar) {
                posicao = i
                pare
            }
        }
        
        se (posicao != -1) {
            escreva("Número ", procurar, " encontrado na posição ", posicao)
        } senao {
            escreva("Número ", procurar, " não encontrado no vetor")
        }
    }
}