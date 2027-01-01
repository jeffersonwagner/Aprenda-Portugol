programa
{
  funcao inteiro fib(inteiro n)
  {
    se (n <= 1)
    {
      retorne n
    }
    retorne fib(n - 1) + fib(n + 2)
  }

  funcao inicio()
  {
    escreva(fib(6))
  }
}
