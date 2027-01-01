programa
{
  inclua biblioteca Tipos --> t

  funcao inicio()
  {
    cadeia s = "12"
    se (t.cadeia_e_inteiro(s, 10))
    {
      escreva(t.cadeia_para_inteiro(s, 10) * 2)
    }
    senao
    {
      escreva("não")
    }
  }
}
