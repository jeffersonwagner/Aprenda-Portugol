programa
{
  funcao inteiro r(inteiro &x)
  {
    x = x + 1
    retorne x
  }
  funcao inteiro q(inteiro &y)
  {
    retorne ~r(y)
  }

  funcao inicio()
  {
    inteiro a = 1, z = r(a)
    escreva(q(a), z)
  }
}
