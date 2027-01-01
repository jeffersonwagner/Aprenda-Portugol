programa
{
  funcao inteiro somaDigitos(inteiro n)
  {
    se (n < 10)
    {
      retorne n
    }
    retorne n % 10 + somaDigitos(n / 10)
  }

  funcao inicio()
  {
    inteiro numero
    leia(numero)
    escreva(somaDigitos(numero))
  }
}
