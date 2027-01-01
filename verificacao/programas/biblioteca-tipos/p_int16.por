programa
{
  inclua biblioteca Tipos --> t

  funcao inicio()
  {
    escreva(t.cadeia_para_inteiro("FF", 16), "|")
    escreva(t.cadeia_para_inteiro("ff", 16), "|")
    escreva(t.cadeia_para_inteiro("0xFF", 16), "|")
    escreva(t.cadeia_para_inteiro("0XDf5Ac01B", 16), "|")
    escreva(t.cadeia_para_inteiro("A0B551ce", 16), "|")
    escreva(t.cadeia_para_inteiro("-F", 16), "|")
    escreva(t.cadeia_para_inteiro("100x5", 16), "|")
    escreva(t.cadeia_para_inteiro("0X0x1", 16), "|")
    escreva(t.cadeia_para_inteiro("7FFFFFFF", 16), "|")
    escreva(t.cadeia_para_inteiro("80000000", 16), "|")
    escreva(t.cadeia_para_inteiro("0xFFFFFFFF", 16), "|")
  }
}
