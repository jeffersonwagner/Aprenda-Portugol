programa
{
  funcao inteiro h(inteiro n)
  {
    se (n == 0) { retorne 0 }
    retorne ~h(n - 1)
  }

  funcao inicio()
  {
    escreva(h(3))
  }
}
