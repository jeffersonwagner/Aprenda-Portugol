programa
{
  funcao troca(inteiro &a, inteiro &b)
  {
    inteiro t = a
    a = b
    b = t
  }
  funcao inicio()
  {
    inteiro x = 1, y = 2
    troca(x, y)
    escreva(x, " ", y)
  }
}
