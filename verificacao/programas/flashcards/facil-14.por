programa {
    funcao inicio() {
        real num1, num2, resultado
        inteiro operacao
        
        escreva("=== CALCULADORA SIMPLES ===\n")
        escreva("Digite o primeiro número: ")
        leia(num1)
        escreva("Digite o segundo número: ")
        leia(num2)
        
        escreva("Escolha a operação:\n")
        escreva("1 - Soma\n2 - Subtração\n3 - Multiplicação\n4 - Divisão\n")
        leia(operacao)
        
        escolha (operacao) {
            caso 1: resultado = num1 + num2
                   escreva("Resultado: ", resultado) pare
            caso 2: resultado = num1 - num2
                   escreva("Resultado: ", resultado) pare
            caso 3: resultado = num1 * num2
                   escreva("Resultado: ", resultado) pare
            caso 4: se (num2 != 0) {
                       resultado = num1 / num2
                       escreva("Resultado: ", resultado)
                   } senao {
                       escreva("Erro: Divisão por zero!")
                   } pare
            caso contrario: escreva("Operação inválida!")
        }
    }
}