programa
{
  inclua biblioteca Util --> u
  inclua biblioteca Texto --> tx
  inclua biblioteca Matematica --> mat

  funcao inicio()
  {
    escreva(tx.obter_caracter("abc", 0) + tx.obter_caracter("abc", 1), " ", "" + tx.obter_caracter("abc", 0) + 'z')
  }
}
