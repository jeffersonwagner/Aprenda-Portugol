programa
{
  inclua biblioteca Tipos --> t

  funcao inicio()
  {
    escreva(t.cadeia_para_inteiro("52", 10), "|")
    escreva(t.cadeia_para_inteiro("-34", 10), "|")
    escreva(t.cadeia_para_inteiro("+7", 10), "|")
    escreva(t.cadeia_para_inteiro("007", 10), "|")
    escreva(t.cadeia_para_inteiro("0", 10), "|")
    escreva(t.cadeia_para_inteiro("-0", 10), "|")
    escreva(t.cadeia_para_inteiro("2147483647", 10), "|")
    escreva(t.cadeia_para_inteiro("2147483648", 10), "|")
    escreva(t.cadeia_para_inteiro("4294967295", 10), "|")
    escreva(t.cadeia_para_inteiro("4294967296", 10), "|")
    escreva(t.cadeia_para_inteiro("-2147483648", 10), "|")
    escreva(t.cadeia_para_inteiro("-2147483649", 10), "|")
    escreva(t.cadeia_para_inteiro("-3000000000", 10), "|")
    escreva(t.cadeia_para_inteiro("9223372036854775807", 10), "|")
    escreva(t.cadeia_para_inteiro("-9223372036854775808", 10), "|")
  }
}
