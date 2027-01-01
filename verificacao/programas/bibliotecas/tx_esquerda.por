programa
{
  inclua biblioteca Util --> u
  inclua biblioteca Texto --> tx
  inclua biblioteca Matematica --> mat

  funcao inicio()
  {
    escreva(tx.preencher_a_esquerda('0', 5, "42"), " ", tx.preencher_a_esquerda('0', 2, "423"), " ", tx.preencher_a_esquerda(' ', -1, "a"), "|", tx.preencher_a_esquerda('*', 3, ""))
  }
}
