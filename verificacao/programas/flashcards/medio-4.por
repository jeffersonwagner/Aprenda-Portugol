programa {
    funcao inicio() {
        inteiro opcao
        
        faca {
            escreva("\n=== MENU PRINCIPAL ===\n")
            escreva("1 - Saudação\n")
            escreva("2 - Calculadora\n")
            escreva("3 - Data atual\n")
            escreva("0 - Sair\n")
            escreva("Escolha uma opção: ")
            leia(opcao)
            
            escolha (opcao) {
                caso 1: escreva("Olá! Bem-vindo ao programa!\n") pare
                caso 2: escreva("Calculadora em desenvolvimento...\n") pare
                caso 3: escreva("Hoje é um ótimo dia para programar!\n") pare
                caso 0: escreva("Saindo do programa...\n") pare
                caso contrario: escreva("Opção inválida! Tente novamente.\n")
            }
        } enquanto (opcao != 0)
        
        escreva("Programa finalizado!")
    }
}