programa
{
  inclua biblioteca Util --> u
  inclua biblioteca Texto --> tx
  inclua biblioteca Matematica --> mat

  funcao inicio()
  {
    escreva(mat.arredondar(123456789012345678901.5, 0), " ", mat.arredondar(1.5, 20))
  }
}
