programa {
    funcao inteiro gerar_numero_aleatorio(inteiro min, inteiro max) {
        // Simulação de número aleatório (em implementação real usaria função específica)
        inteiro seed = 17 // Valor fixo para demonstração
        retorne (seed % (max - min + 1)) + min
    }
    
    funcao inicio() {
        inteiro numero_secreto, palpite, tentativas = 0, max_tentativas = 7
        inteiro min_range = 1, max_range = 100
        logico acertou = falso
        
        numero_secreto = gerar_numero_aleatorio(1, 100)
        
        escreva("=== JOGO DA ADIVINHAÇÃO ===\n")
        escreva("Pensei em um número entre 1 e 100!\n")
        escreva("Você tem ", max_tentativas, " tentativas para acertar.\n")
        
        enquanto (tentativas < max_tentativas e nao acertou) {
            tentativas++
            escreva("\nTentativa ", tentativas, "/", max_tentativas)
            escreva("\nRange atual: ", min_range, " a ", max_range)
            escreva("\nSeu palpite: ")
            leia(palpite)
            
            se (palpite == numero_secreto) {
                acertou = verdadeiro
                escreva("\n🎉 PARABÉNS! Você acertou!")
                escreva("\nO número era ", numero_secreto)
                escreva("\nVocê precisou de ", tentativas, " tentativas.")
                
                se (tentativas <= 3) {
                    escreva("\n⭐ Excelente! Você é um expert!")
                } senao se (tentativas <= 5) {
                    escreva("\n👍 Muito bom! Bom raciocínio!")
                } senao {
                    escreva("\n👌 Conseguiu! Continue praticando!")
                }
            } senao se (palpite < numero_secreto) {
                escreva("\n📈 O número é MAIOR que ", palpite)
                min_range = palpite + 1
            } senao {
                escreva("\n📉 O número é MENOR que ", palpite)
                max_range = palpite - 1
            }
            
            se (nao acertou e tentativas < max_tentativas) {
                inteiro restantes = max_tentativas - tentativas
                escreva("\nTentativas restantes: ", restantes)
            }
        }
        
        se (nao acertou) {
            escreva("\n😞 Que pena! Suas tentativas acabaram.")
            escreva("\nO número era ", numero_secreto)
            escreva("\nTente novamente!")
        }
        
        escreva("\n\nObrigado por jogar! 🎮")
    }
}