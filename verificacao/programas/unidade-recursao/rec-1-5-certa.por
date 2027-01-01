programa
{
  funcao subir(inteiro n)
  {
    se (n <= 5)
    {
      escreva(n, " ")
      subir(n + 1)
    }
  }

  funcao inicio()
  {
    subir(1)
  }
}
