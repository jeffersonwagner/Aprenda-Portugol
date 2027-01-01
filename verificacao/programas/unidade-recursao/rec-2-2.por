programa
{
  funcao inteiro fatorial(inteiro n)
  {
    se (n <= 1)
    {
      retorne 1
    }
    retorne n * fatorial(n - 1)
  }

  funcao inicio()
  {
    escreva(fatorial(4))
  }
}
