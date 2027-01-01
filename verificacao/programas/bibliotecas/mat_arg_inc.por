programa
{
  inclua biblioteca Util --> u
  inclua biblioteca Texto --> tx
  inclua biblioteca Matematica --> mat

  funcao inicio()
  {
    inteiro x = 3
    escreva(mat.potencia(x++, 2), x)
  }
}
