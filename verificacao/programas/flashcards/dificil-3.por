programa {
    funcao inteiro fatorial(inteiro n) {
        se (n <= 1) {
            retorne 1
        } senao {
            retorne n * fatorial(n - 1)
        }
    }
    
    funcao inicio() {
        inteiro numero, resultado
        
        escreva("Digite um número para calcular o fatorial: ")
        leia(numero)
        
        se (numero < 0) {
            escreva("Fatorial não existe para números negativos!")
        } senao {
            resultado = fatorial(numero)
            escreva("\n", numero, "! = ", resultado)
            
            // Mostrando o cálculo passo a passo
            escreva("\n\nCálculo: ")
            para (inteiro i = numero; i >= 1; i--) {
                escreva(i)
                se (i > 1) escreva(" × ")
            }
            escreva(" = ", resultado)
        }
    }
}