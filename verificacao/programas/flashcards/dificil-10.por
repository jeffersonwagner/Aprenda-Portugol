programa {
    funcao real potencia(real base, inteiro expoente) {
        real resultado = 1.0
        para (inteiro i = 0; i < expoente; i++) {
            resultado = resultado * base
        }
        retorne resultado
    }
    
    funcao real raiz_quadrada(real numero) {
        // Método de aproximação (Newton-Raphson simplificado)
        real aproximacao = numero / 2
        para (inteiro i = 0; i < 10; i++) {
            aproximacao = (aproximacao + numero / aproximacao) / 2
        }
        retorne aproximacao
    }
    
    funcao inteiro fatorial(inteiro n) {
        se (n <= 1) {
            retorne 1
        } senao {
            retorne n * fatorial(n - 1)
        }
    }
    
    funcao inicio() {
        inteiro opcao
        real num1, num2, resultado
        inteiro num_int
        
        faca {
            escreva("\n=== CALCULADORA CIENTÍFICA ===\n")
            escreva("1 - Soma\n")
            escreva("2 - Subtração\n")
            escreva("3 - Multiplicação\n")
            escreva("4 - Divisão\n")
            escreva("5 - Potência\n")
            escreva("6 - Raiz Quadrada\n")
            escreva("7 - Fatorial\n")
            escreva("8 - Porcentagem\n")
            escreva("0 - Sair\n")
            escreva("\nEscolha uma operação: ")
            leia(opcao)
            
            escolha (opcao) {
                caso 1:
                    escreva("Digite o primeiro número: ")
                    leia(num1)
                    escreva("Digite o segundo número: ")
                    leia(num2)
                    resultado = num1 + num2
                    escreva("Resultado: ", num1, " + ", num2, " = ", resultado)
                    pare
                    
                caso 2:
                    escreva("Digite o primeiro número: ")
                    leia(num1)
                    escreva("Digite o segundo número: ")
                    leia(num2)
                    resultado = num1 - num2
                    escreva("Resultado: ", num1, " - ", num2, " = ", resultado)
                    pare
                    
                caso 3:
                    escreva("Digite o primeiro número: ")
                    leia(num1)
                    escreva("Digite o segundo número: ")
                    leia(num2)
                    resultado = num1 * num2
                    escreva("Resultado: ", num1, " × ", num2, " = ", resultado)
                    pare
                    
                caso 4:
                    escreva("Digite o dividendo: ")
                    leia(num1)
                    escreva("Digite o divisor: ")
                    leia(num2)
                    se (num2 != 0) {
                        resultado = num1 / num2
                        escreva("Resultado: ", num1, " ÷ ", num2, " = ", resultado)
                    } senao {
                        escreva("❌ Erro: Divisão por zero!")
                    }
                    pare
                    
                caso 5:
                    escreva("Digite a base: ")
                    leia(num1)
                    escreva("Digite o expoente: ")
                    leia(num_int)
                    resultado = potencia(num1, num_int)
                    escreva("Resultado: ", num1, "^", num_int, " = ", resultado)
                    pare
                    
                caso 6:
                    escreva("Digite o número: ")
                    leia(num1)
                    se (num1 >= 0) {
                        resultado = raiz_quadrada(num1)
                        escreva("Resultado: √", num1, " = ", resultado)
                    } senao {
                        escreva("❌ Erro: Raiz de número negativo!")
                    }
                    pare
                    
                caso 7:
                    escreva("Digite um número inteiro: ")
                    leia(num_int)
                    se (num_int >= 0) {
                        resultado = fatorial(num_int)
                        escreva("Resultado: ", num_int, "! = ", resultado)
                    } senao {
                        escreva("❌ Erro: Fatorial de número negativo!")
                    }
                    pare
                    
                caso 8:
                    escreva("Digite o valor: ")
                    leia(num1)
                    escreva("Digite a porcentagem: ")
                    leia(num2)
                    resultado = (num1 * num2) / 100
                    escreva("Resultado: ", num2, "% de ", num1, " = ", resultado)
                    pare
                    
                caso 0:
                    escreva("\n👋 Calculadora encerrada!")
                    pare
                    
                caso contrario:
                    escreva("❌ Opção inválida!")
            }
        } enquanto (opcao != 0)
    }
}