programa {
    cadeia nomes[5]
    real notas1[5], notas2[5], notas3[5], medias[5]
    inteiro total_alunos = 0
    
    funcao cadastrar_aluno() {
        se (total_alunos < 5) {
            escreva("\n=== CADASTRO DE ALUNO ===\n")
            escreva("Nome do aluno: ")
            leia(nomes[total_alunos])
            
            escreva("Nota 1: ")
            leia(notas1[total_alunos])
            escreva("Nota 2: ")
            leia(notas2[total_alunos])
            escreva("Nota 3: ")
            leia(notas3[total_alunos])
            
            medias[total_alunos] = (notas1[total_alunos] + notas2[total_alunos] + notas3[total_alunos]) / 3
            
            total_alunos++
            escreva("\n✅ Aluno cadastrado com sucesso!")
        } senao {
            escreva("\n❌ Limite de alunos atingido (máximo 5)!")
        }
    }
    
    funcao exibir_boletim() {
        se (total_alunos == 0) {
            escreva("\n❌ Nenhum aluno cadastrado!")
            retorne
        }
        
        escreva("\n=== BOLETIM DA TURMA ===\n")
        para (inteiro i = 0; i < total_alunos; i++) {
            escreva("\nAluno: ", nomes[i], "\n")
            escreva("Nota 1: ", notas1[i], "\n")
            escreva("Nota 2: ", notas2[i], "\n")
            escreva("Nota 3: ", notas3[i], "\n")
            escreva("Média: ", medias[i], "\n")
            
            se (medias[i] >= 7.0) {
                escreva("Situação: ✅ APROVADO\n")
            } senao se (medias[i] >= 5.0) {
                escreva("Situação: ⚠️ RECUPERAÇÃO\n")
            } senao {
                escreva("Situação: ❌ REPROVADO\n")
            }
            escreva("------------------------")
        }
    }
    
    funcao estatisticas_turma() {
        se (total_alunos == 0) {
            escreva("\n❌ Nenhum aluno cadastrado!")
            retorne
        }
        
        real soma_medias = 0, maior_media = medias[0], menor_media = medias[0]
        inteiro aprovados = 0, recuperacao = 0, reprovados = 0
        cadeia melhor_aluno = nomes[0], pior_aluno = nomes[0]
        
        para (inteiro i = 0; i < total_alunos; i++) {
            soma_medias = soma_medias + medias[i]
            
            se (medias[i] > maior_media) {
                maior_media = medias[i]
                melhor_aluno = nomes[i]
            }
            
            se (medias[i] < menor_media) {
                menor_media = medias[i]
                pior_aluno = nomes[i]
            }
            
            se (medias[i] >= 7.0) {
                aprovados++
            } senao se (medias[i] >= 5.0) {
                recuperacao++
            } senao {
                reprovados++
            }
        }
        
        real media_turma = soma_medias / total_alunos
        
        escreva("\n=== ESTATÍSTICAS DA TURMA ===\n")
        escreva("Total de alunos: ", total_alunos, "\n")
        escreva("Média da turma: ", media_turma, "\n")
        escreva("\nSituação dos alunos:\n")
        escreva("✅ Aprovados: ", aprovados, " (", (aprovados * 100) / total_alunos, "%)\n")
        escreva("⚠️ Recuperação: ", recuperacao, " (", (recuperacao * 100) / total_alunos, "%)\n")
        escreva("❌ Reprovados: ", reprovados, " (", (reprovados * 100) / total_alunos, "%)\n")
        escreva("\nDestaques:\n")
        escreva("🏆 Melhor aluno: ", melhor_aluno, " (", maior_media, ")\n")
        escreva("📚 Precisa de ajuda: ", pior_aluno, " (", menor_media, ")\n")
    }
    
    funcao inicio() {
        inteiro opcao
        
        faca {
            escreva("\n=== SISTEMA ACADÊMICO ===\n")
            escreva("1 - Cadastrar aluno\n")
            escreva("2 - Exibir boletim\n")
            escreva("3 - Estatísticas da turma\n")
            escreva("4 - Buscar aluno\n")
            escreva("0 - Sair\n")
            escreva("\nEscolha uma opção: ")
            leia(opcao)
            
            escolha (opcao) {
                caso 1: cadastrar_aluno() pare
                caso 2: exibir_boletim() pare
                caso 3: estatisticas_turma() pare
                caso 4:
                    se (total_alunos == 0) {
                        escreva("\n❌ Nenhum aluno cadastrado!")
                    } senao {
                        cadeia nome_busca
                        logico encontrado = falso
                        
                        escreva("\nDigite o nome do aluno: ")
                        leia(nome_busca)
                        
                        para (inteiro i = 0; i < total_alunos; i++) {
                            se (nomes[i] == nome_busca) {
                                escreva("\n=== DADOS DO ALUNO ===\n")
                                escreva("Nome: ", nomes[i], "\n")
                                escreva("Notas: ", notas1[i], " | ", notas2[i], " | ", notas3[i], "\n")
                                escreva("Média: ", medias[i], "\n")
                                
                                se (medias[i] >= 7.0) {
                                    escreva("Situação: ✅ APROVADO")
                                } senao se (medias[i] >= 5.0) {
                                    escreva("Situação: ⚠️ RECUPERAÇÃO")
                                } senao {
                                    escreva("Situação: ❌ REPROVADO")
                                }
                                encontrado = verdadeiro
                                pare
                            }
                        }
                        
                        se (nao encontrado) {
                            escreva("\n❌ Aluno não encontrado!")
                        }
                    }
                    pare
                caso 0: escreva("\n👋 Sistema encerrado!") pare
                caso contrario: escreva("\n❌ Opção inválida!")
            }
        } enquanto (opcao != 0)
    }
}