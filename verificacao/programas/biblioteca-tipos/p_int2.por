programa
{
  inclua biblioteca Tipos --> t

  funcao inicio()
  {
    escreva(t.cadeia_para_inteiro("101", 2), "|")
    escreva(t.cadeia_para_inteiro("0b1001", 2), "|")
    escreva(t.cadeia_para_inteiro("0B1101", 2), "|")
    escreva(t.cadeia_para_inteiro("-101", 2), "|")
    escreva(t.cadeia_para_inteiro("+1", 2), "|")
    escreva(t.cadeia_para_inteiro("11111111111111111111111111111111", 2), "|")
    escreva(t.cadeia_para_inteiro("1", 2), "|")
    escreva(t.cadeia_para_inteiro("010b1", 2), "|")
  }
}
