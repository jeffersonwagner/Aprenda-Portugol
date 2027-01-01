programa
{
  inclua biblioteca Tipos --> t

  funcao inicio()
  {
    cadeia s = "R$ " + t.real_para_cadeia(5)
    escreva(s + t.logico_para_cadeia(falso))
  }
}
