programa
{
  funcao inteiro r(inteiro &x)
  {
    x = x + 1
    retorne x
  }

  funcao inicio()
  {
    inteiro a = 1, b = 1, z = r(a)
    escreva(~r(b), " ", b, z)
    r(b)
    escreva(b)
  }
}
