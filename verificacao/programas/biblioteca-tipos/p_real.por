programa
{
  inclua biblioteca Tipos --> t

  funcao inicio()
  {
    escreva(t.cadeia_para_real("1.5"), "|")
    escreva(t.cadeia_para_real("-2"), "|")
    escreva(t.cadeia_para_real("3"), "|")
    escreva(t.cadeia_para_real(".5"), "|")
    escreva(t.cadeia_para_real("5."), "|")
    escreva(t.cadeia_para_real("1e3"), "|")
    escreva(t.cadeia_para_real("1E-3"), "|")
    escreva(t.cadeia_para_real("+4"), "|")
    escreva(t.cadeia_para_real(" 7.5 "), "|")
    escreva(t.cadeia_para_real("\t8\n"), "|")
    escreva(t.cadeia_para_real("1.5f"), "|")
    escreva(t.cadeia_para_real("2d"), "|")
    escreva(t.cadeia_para_real("3D"), "|")
    escreva(t.cadeia_para_real("4F"), "|")
    escreva(t.cadeia_para_real("NaN"), "|")
    escreva(t.cadeia_para_real("Infinity"), "|")
    escreva(t.cadeia_para_real("-Infinity"), "|")
    escreva(t.cadeia_para_real("+Infinity"), "|")
    escreva(t.cadeia_para_real("1e400"), "|")
    escreva(t.cadeia_para_real("-0"), "|")
    escreva(t.cadeia_para_real("123456789.123"), "|")
    escreva(t.cadeia_para_real("0.1"), "|")
  }
}
