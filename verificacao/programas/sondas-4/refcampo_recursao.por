programa
{
  funcao f(inteiro &r)
  {
    r = r + 1
  }
  funcao h(inteiro n)
  {
    inteiro x = n
    f(x)
    se (n > 0) { h(n - 1) }
    escreva(x, " ")
  }
  funcao inicio()
  {
    h(3)
  }
}
