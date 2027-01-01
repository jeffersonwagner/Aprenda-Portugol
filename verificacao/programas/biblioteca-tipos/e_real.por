programa
{
  inclua biblioteca Tipos --> t

  funcao inicio()
  {
    escreva(t.cadeia_e_real("1.5"), "|")
    escreva(t.cadeia_e_real("-1.5"), "|")
    escreva(t.cadeia_e_real("1"), "|")
    escreva(t.cadeia_e_real("1."), "|")
    escreva(t.cadeia_e_real(".5"), "|")
    escreva(t.cadeia_e_real("+1.5"), "|")
    escreva(t.cadeia_e_real("1e5"), "|")
    escreva(t.cadeia_e_real("1.5e3"), "|")
    escreva(t.cadeia_e_real("1,5"), "|")
    escreva(t.cadeia_e_real(""), "|")
    escreva(t.cadeia_e_real("NaN"), "|")
    escreva(t.cadeia_e_real(" 1.5"), "|")
    escreva(t.cadeia_e_real("1.5\n"), "|")
    escreva(t.cadeia_e_real("0.0"), "|")
    escreva(t.cadeia_e_real("1.5.2"), "|")
    escreva(t.cadeia_e_real("007.50"), "|")
  }
}
