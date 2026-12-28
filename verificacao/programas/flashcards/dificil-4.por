programa {
    funcao inteiro fibonacci(inteiro n) {
        se (n <= 1) {
            retorne n
        } senao {
            retorne fibonacci(n - 1) + fibonacci(n - 2)
        }
    }
    
    funcao inicio() {
        inteiro termos
        
        escreva("Quantos termos da sequência Fibonacci deseja ver? ")
        leia(termos)
        
        se (termos <= 0) {
            escreva("Número de termos deve ser positivo!")
        } senao {
            escreva("\nSequência de Fibonacci com ", termos, " termos:\n")
            
            para (inteiro i = 0; i < termos; i++) {
                escreva("F(", i, ") = ", fibonacci(i))
                se (i < termos - 1) escreva(", ")
            }
            
            escreva("\n\nÚltimo termo: F(", termos - 1, ") = ", fibonacci(termos - 1))
        }
    }
}