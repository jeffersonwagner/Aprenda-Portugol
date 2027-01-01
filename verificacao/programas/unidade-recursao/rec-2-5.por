programa
{
  inteiro total = 0
  funcao inteiro fatorial(inteiro n)
  {
    total++
    se (n <= 1)
    {
      retorne 1
    }
    retorne n * fatorial(n - 1)
  }

  funcao inicio()
  {
    inteiro f = fatorial(3)
    escreva(f, " ", total)
  }
}
