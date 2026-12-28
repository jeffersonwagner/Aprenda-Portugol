programa
{
  funcao conta(inteiro n, inteiro &total)
  {
    se (n > 0) { total = total + n conta(n - 1, total) }
  }
  funcao inicio()
  {
    inteiro t = 0
    conta(4, t)
    escreva(t)
  }
}
