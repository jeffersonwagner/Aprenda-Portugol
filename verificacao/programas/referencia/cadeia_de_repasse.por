programa
{
  funcao g(inteiro &n) { n = n + 10 }
  funcao f(inteiro &m) { g(m) m = m * 2 }
  funcao inicio()
  {
    inteiro x = 1
    f(x)
    escreva(x)
  }
}
