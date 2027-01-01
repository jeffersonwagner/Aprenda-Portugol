programa
{
  funcao contar(inteiro n)
  {
    se (n > 0)
    {
      contar(n - 1)
      escreva(n, " ")
    }
  }

  funcao inicio()
  {
    contar(3)
  }
}
