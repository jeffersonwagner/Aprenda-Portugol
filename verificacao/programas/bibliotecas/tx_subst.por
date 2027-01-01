programa
{
  inclua biblioteca Util --> u
  inclua biblioteca Texto --> tx
  inclua biblioteca Matematica --> mat

  funcao inicio()
  {
    escreva(tx.substituir("banana", "a", "o"), " ", tx.substituir("aaa", "aa", "b"), " ", tx.substituir("abc", "x", "y"), " ", tx.substituir("abc", "", "-"), " ", tx.substituir("a.b.c", ".", "$&"), " ", tx.substituir("banana", "na", ""))
  }
}
