programa
{
  inclua biblioteca Tipos --> t

  funcao inicio()
  {
    escreva(t.real_para_cadeia(t.cadeia_para_real("NaN")), "|")
    escreva(t.real_para_cadeia(t.cadeia_para_real("Infinity")), "|")
    escreva(t.real_para_cadeia(t.cadeia_para_real("-Infinity")), "|")
    escreva(t.real_para_inteiro(t.cadeia_para_real("NaN")), "|")
    escreva(t.real_para_inteiro(t.cadeia_para_real("Infinity")), "|")
    escreva(t.real_para_inteiro(t.cadeia_para_real("-Infinity")), "|")
  }
}
