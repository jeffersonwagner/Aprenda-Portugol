programa {
    funcao inicio() {
        cadeia usuario_correto = "admin"
        cadeia senha_correta = "123456"
        cadeia usuario, senha
        inteiro tentativas = 0
        logico logado = falso
        
        escreva("=== SISTEMA DE LOGIN ===\n")
        
        enquanto (tentativas < 3 e nao logado) {
            escreva("\nTentativa ", tentativas + 1, " de 3")
            escreva("\nUsuário: ")
            leia(usuario)
            escreva("Senha: ")
            leia(senha)
            
            se (usuario == usuario_correto e senha == senha_correta) {
                logado = verdadeiro
                escreva("\n✅ Login realizado com sucesso!")
                escreva("\nBem-vindo ao sistema, ", usuario, "!")
            } senao {
                tentativas++
                se (tentativas < 3) {
                    escreva("\n❌ Usuário ou senha incorretos!")
                }
            }
        }
        
        se (nao logado) {
            escreva("\n🔒 Acesso bloqueado! Muitas tentativas incorretas.")
        }
    }
}