programa
{
  inclua biblioteca Matematica --> mat
  funcao real area(real r)
  {
    retorne mat.PI * mat.potencia(r, 2)
  }
  funcao inteiro dobro(real r)
  {
    retorne mat.potencia(r, 2)
  }
  funcao inicio()
  {
    escreva(area(2), " ", dobro(2.5))
  }
}
