programa
{
  inclua biblioteca Util --> u
  inclua biblioteca Texto --> tx
  inclua biblioteca Matematica --> mat

  funcao inicio()
  {
    escreva(mat.arredondar(3.14159, 2), " ", mat.arredondar(2.5, 0), " ", mat.arredondar(-2.5, 0), " ", mat.arredondar(-0.2, 0), " ", mat.arredondar(7, 2), " ", mat.arredondar(1234.5, -2), " ", mat.arredondar(1.005, 2))
  }
}
