programa {
    funcao inicio() {
        inteiro idade
        escreva("Digite sua idade: ")
        leia(idade)
        
        se (idade < 0) {
            escreva("Idade inválida!")
        } senao se (idade <= 12) {
            escreva("Classificação: CRIANÇA")
        } senao se (idade <= 17) {
            escreva("Classificação: ADOLESCENTE")
        } senao se (idade <= 64) {
            escreva("Classificação: ADULTO")
        } senao {
            escreva("Classificação: IDOSO")
        }
    }
}