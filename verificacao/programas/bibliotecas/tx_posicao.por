programa
{
  inclua biblioteca Util --> u
  inclua biblioteca Texto --> tx
  inclua biblioteca Matematica --> mat

  funcao inicio()
  {
    escreva(tx.posicao_texto("na", "banana", 0), tx.posicao_texto("na", "banana", 3), " ", tx.posicao_texto("x", "banana", 0), " ", tx.posicao_texto("b", "banana", -5), " ", tx.posicao_texto("", "banana", 20), " ", tx.posicao_texto("a", "banana", 20))
  }
}
