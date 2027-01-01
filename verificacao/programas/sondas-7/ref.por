programa
{
  funcao r(inteiro &x)
  {
    x = x & 2
  }

  funcao inicio()
  {
    inteiro a = 6
    r(a)
    escreva(a & 3)
  }
}
