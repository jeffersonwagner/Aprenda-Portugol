programa
{
  inclua biblioteca Util --> u
  inclua biblioteca Texto --> tx
  inclua biblioteca Matematica --> mat

  funcao inicio()
  {
    escreva(tx.extrair_subtexto("salgado", 0, 3), " ", tx.extrair_subtexto("salgado", 3, 7), " ", tx.extrair_subtexto("salgado", 1, 5), "[", tx.extrair_subtexto("salgado", 2, 2), "]")
  }
}
