programa
{
  funcao contar(inteiro n)
  {
    se (n > 0)
    {
      escreva(n, " ")
      contar(n - 1)
    }
  }

  funcao inicio()
  {
    contar(3)
  }
}
