programa
{
  funcao logico par(inteiro n)
  {
    se (n == 0) { retorne verdadeiro }
    retorne impar(n - 1)
  }
  funcao logico impar(inteiro n)
  {
    se (n == 0) { retorne falso }
    retorne par(n - 1)
  }
  funcao inicio()
  {
    escreva(par(7), par(4))
  }
}
