programa
{
  funcao f(inteiro &r)
  {
    r = r + 1
  }
  funcao h(inteiro n)
  {
    f(n)
    se (n < 4) { h(n) }
    escreva(n, " ")
  }
  funcao inicio()
  {
    h(0)
  }
}
