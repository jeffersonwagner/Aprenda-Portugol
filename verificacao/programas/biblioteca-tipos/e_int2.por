programa
{
  inclua biblioteca Tipos --> t

  funcao inicio()
  {
    escreva(t.cadeia_e_inteiro("101", 2), "|")
    escreva(t.cadeia_e_inteiro("0b1001", 2), "|")
    escreva(t.cadeia_e_inteiro("0B1", 2), "|")
    escreva(t.cadeia_e_inteiro("2", 2), "|")
    escreva(t.cadeia_e_inteiro("0b", 2), "|")
    escreva(t.cadeia_e_inteiro("", 2), "|")
    escreva(t.cadeia_e_inteiro("-1", 2), "|")
    escreva(t.cadeia_e_inteiro("b1", 2), "|")
    escreva(t.cadeia_e_inteiro("0b0b1", 2), "|")
    escreva(t.cadeia_e_inteiro("1\n", 2), "|")
    escreva(t.cadeia_e_inteiro("00", 2), "|")
  }
}
