programa
{
  inclua biblioteca Tipos --> t

  funcao inicio()
  {
    escreva(t.cadeia_e_inteiro("FF", 16), "|")
    escreva(t.cadeia_e_inteiro("ff00FF", 16), "|")
    escreva(t.cadeia_e_inteiro("0xFF5AC", 16), "|")
    escreva(t.cadeia_e_inteiro("0XDf5Ac01B", 16), "|")
    escreva(t.cadeia_e_inteiro("0x", 16), "|")
    escreva(t.cadeia_e_inteiro("", 16), "|")
    escreva(t.cadeia_e_inteiro("G", 16), "|")
    escreva(t.cadeia_e_inteiro("-F", 16), "|")
    escreva(t.cadeia_e_inteiro("x1", 16), "|")
    escreva(t.cadeia_e_inteiro("0x0x1", 16), "|")
    escreva(t.cadeia_e_inteiro("10", 16), "|")
  }
}
