programa
{
  funcao f(inteiro &a, inteiro &b) { a = a + 1 b = b * 10 escreva(a, " ", b, " ") }
  funcao inicio()
  {
    inteiro x = 1
    f(x, x)
    escreva(x)
  }
}
