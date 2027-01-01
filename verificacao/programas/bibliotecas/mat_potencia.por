programa
{
  inclua biblioteca Util --> u
  inclua biblioteca Texto --> tx
  inclua biblioteca Matematica --> mat

  funcao inicio()
  {
    escreva(mat.potencia(2, 3), " ", mat.potencia(2.0, 0.5), " ", mat.potencia(2, -1), " ", mat.potencia(-8, 1.0 / 3), " ", mat.potencia(0, 0))
  }
}
