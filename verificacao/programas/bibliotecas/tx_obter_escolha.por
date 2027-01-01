programa
{
  inclua biblioteca Util --> u
  inclua biblioteca Texto --> tx
  inclua biblioteca Matematica --> mat

  funcao inicio()
  {
    escolha (tx.obter_caracter("abc", 1)) { caso 'a': escreva(1) pare caso 'b': escreva(2) pare }
  }
}
