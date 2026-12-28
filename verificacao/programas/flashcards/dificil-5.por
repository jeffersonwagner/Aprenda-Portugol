programa {
    funcao inteiro busca_binaria(inteiro vetor[], inteiro tamanho, inteiro valor) {
        inteiro inicio = 0, fim = tamanho - 1, meio
        
        enquanto (inicio <= fim) {
            meio = (inicio + fim) / 2
            
            se (vetor[meio] == valor) {
                retorne meio
            } senao se (vetor[meio] < valor) {
                inicio = meio + 1
            } senao {
                fim = meio - 1
            }
        }
        retorne -1 // Não encontrado
    }
    
    funcao inicio() {
        inteiro numeros[8] = {2, 5, 8, 12, 16, 23, 38, 45}
        inteiro procurar, resultado
        
        escreva("Vetor ordenado: ")
        para (inteiro i = 0; i < 8; i++) {
            escreva(numeros[i], " ")
        }
        
        escreva("\n\nDigite o número a procurar: ")
        leia(procurar)
        
        resultado = busca_binaria(numeros, 8, procurar)
        
        se (resultado != -1) {
            escreva("\n✅ Número ", procurar, " encontrado na posição ", resultado)
        } senao {
            escreva("\n❌ Número ", procurar, " não encontrado no vetor")
        }
    }
}