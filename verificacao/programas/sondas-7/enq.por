programa
{
  funcao inicio()
  {
    inteiro n = 13, t = 0
    enquanto (n != 0) { t += n & 1
     n = n >> 1 }
    escreva(t)
  }
}
