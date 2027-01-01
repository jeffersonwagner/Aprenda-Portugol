programa
{
  funcao inteiro fib(inteiro n)
  {
    se (n <= 1)
    {
      retorne n
    }
    retorne fib(n - 1) + fib(n)
  }

  funcao inicio()
  {
    escreva(fib(6))
  }
}
