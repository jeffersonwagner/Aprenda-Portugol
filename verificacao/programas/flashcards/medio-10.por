programa {
    funcao inicio() {
        real notas[4], soma = 0.0, media
        
        escreva("=== SISTEMA DE NOTAS ===\n")
        para (inteiro i = 0; i < 4; i++) {
            escreva("Digite a ", i + 1, "ª nota: ")
            leia(notas[i])
            soma = soma + notas[i]
        }
        
        media = soma / 4
        
        escreva("\n=== BOLETIM ===\n")
        para (inteiro i = 0; i < 4; i++) {
            escreva("Nota ", i + 1, ": ", notas[i], "\n")
        }
        
        escreva("Média: ", media, "\n")
        
        se (media >= 7.0) {
            escreva("Situação: APROVADO! 🎉")
        } senao se (media >= 5.0) {
            escreva("Situação: RECUPERAÇÃO 📚")
        } senao {
            escreva("Situação: REPROVADO 😞")
        }
    }
}