programa
{
  inclua biblioteca Tipos --> t

  funcao inicio()
  {
    real x = t.cadeia_para_real("2.5")
    inteiro n = t.cadeia_para_inteiro("10", 10)
    escreva(x * n, " ", t.real_para_inteiro(x) + n)
  }
}
