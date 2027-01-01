programa
{
  funcao inteiro digitos(inteiro n)
  {
    se (n < 10)
    {
      retorne 1
    }
    retorne 1 + digitos(n / 10)
  }

  funcao inicio()
  {
    escreva(digitos(4725))
  }
}
