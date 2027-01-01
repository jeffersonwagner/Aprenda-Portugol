programa
{
  inclua biblioteca Util --> u
  inclua biblioteca Texto --> tx
  inclua biblioteca Matematica --> mat

  funcao inicio()
  {
    caracter c = tx.obter_caracter("abc", 1)
    escreva(c, c == 'b')
  }
}
