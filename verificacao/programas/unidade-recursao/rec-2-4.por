programa
{
  funcao inteiro potencia2(inteiro n)
  {
    se (n == 0)
    {
      retorne 1
    }
    retorne 2 * potencia2(n - 1)
  }

  funcao inicio()
  {
    escreva(potencia2(0), " ", potencia2(5))
  }
}
