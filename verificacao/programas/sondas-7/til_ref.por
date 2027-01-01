programa
{
  funcao inteiro r(inteiro &x)
  {
    x = x + 1
    retorne x
  }

  funcao inicio()
  {
    inteiro a = 1, z = r(a)
    escreva(~r(a), " ", a, z)
  }
}
