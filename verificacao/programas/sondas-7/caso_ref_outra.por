programa
{
  funcao inteiro r(inteiro &x)
  {
    x = x + 1
    retorne x
  }

  funcao inicio()
  {
    inteiro a = 1, b = 1, z = r(a)
    escolha (2) { caso r(b): escreva("s") pare caso 9: escreva("n") }
    escreva(b, z)
  }
}
