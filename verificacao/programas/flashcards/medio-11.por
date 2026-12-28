programa {
    funcao saudar(cadeia nome) {
        escreva("Olá, ", nome, "! Seja bem-vindo(a)!\n")
        escreva("Esperamos que tenha um ótimo dia! 😊\n")
    }
    
    funcao inicio() {
        cadeia usuario
        
        escreva("Digite seu nome: ")
        leia(usuario)
        
        escreva("\n")
        saudar(usuario)
        saudar("Programador")
    }
}