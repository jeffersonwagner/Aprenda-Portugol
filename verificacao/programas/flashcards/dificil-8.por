programa {
    cadeia nomes[3]
    inteiro idades[3]
    real salarios[3]
    inteiro total_cadastros = 0
    
    funcao cadastrar_pessoa() {
        se (total_cadastros < 3) {
            escreva("\n=== CADASTRO DE PESSOA ===\n")
            escreva("Nome: ")
            leia(nomes[total_cadastros])
            escreva("Idade: ")
            leia(idades[total_cadastros])
            escreva("Salário: R$ ")
            leia(salarios[total_cadastros])
            
            total_cadastros++
            escreva("\n✅ Pessoa cadastrada com sucesso!")
        } senao {
            escreva("\n❌ Limite de cadastros atingido (máximo 3)!")
        }
    }
    
    funcao listar_pessoas() {
        se (total_cadastros == 0) {
            escreva("\n❌ Nenhuma pessoa cadastrada!")
            retorne
        }
        
        escreva("\n=== LISTA DE PESSOAS CADASTRADAS ===\n")
        para (inteiro i = 0; i < total_cadastros; i++) {
            escreva("Pessoa ", i + 1, ":\n")
            escreva("  Nome: ", nomes[i], "\n")
            escreva("  Idade: ", idades[i], " anos\n")
            escreva("  Salário: R$ ", salarios[i], "\n\n")
        }
    }
    
    funcao buscar_pessoa() {
        se (total_cadastros == 0) {
            escreva("\n❌ Nenhuma pessoa cadastrada!")
            retorne
        }
        
        cadeia nome_busca
        logico encontrado = falso
        
        escreva("\nDigite o nome a buscar: ")
        leia(nome_busca)
        
        para (inteiro i = 0; i < total_cadastros; i++) {
            se (nomes[i] == nome_busca) {
                escreva("\n=== PESSOA ENCONTRADA ===\n")
                escreva("Nome: ", nomes[i], "\n")
                escreva("Idade: ", idades[i], " anos\n")
                escreva("Salário: R$ ", salarios[i], "\n")
                encontrado = verdadeiro
                pare
            }
        }
        
        se (nao encontrado) {
            escreva("\n❌ Pessoa não encontrada!")
        }
    }
    
    funcao inicio() {
        inteiro opcao
        
        faca {
            escreva("\n=== SISTEMA DE CADASTRO ===\n")
            escreva("1 - Cadastrar pessoa\n")
            escreva("2 - Listar pessoas\n")
            escreva("3 - Buscar pessoa\n")
            escreva("4 - Estatísticas\n")
            escreva("0 - Sair\n")
            escreva("\nEscolha uma opção: ")
            leia(opcao)
            
            escolha (opcao) {
                caso 1: cadastrar_pessoa() pare
                caso 2: listar_pessoas() pare
                caso 3: buscar_pessoa() pare
                caso 4: 
                    se (total_cadastros > 0) {
                        real media_idade = 0, media_salario = 0
                        para (inteiro i = 0; i < total_cadastros; i++) {
                            media_idade = media_idade + idades[i]
                            media_salario = media_salario + salarios[i]
                        }
                        media_idade = media_idade / total_cadastros
                        media_salario = media_salario / total_cadastros
                        
                        escreva("\n=== ESTATÍSTICAS ===\n")
                        escreva("Total de pessoas: ", total_cadastros, "\n")
                        escreva("Média de idade: ", media_idade, " anos\n")
                        escreva("Média salarial: R$ ", media_salario, "\n")
                    } senao {
                        escreva("\n❌ Nenhuma pessoa cadastrada!")
                    }
                    pare
                caso 0: escreva("\n👋 Saindo do sistema...") pare
                caso contrario: escreva("\n❌ Opção inválida!")
            }
        } enquanto (opcao != 0)
    }
}