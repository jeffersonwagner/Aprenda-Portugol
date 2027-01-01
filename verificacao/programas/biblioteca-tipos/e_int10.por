programa
{
  inclua biblioteca Tipos --> t

  funcao inicio()
  {
    escreva(t.cadeia_e_inteiro("12", 10), "|")
    escreva(t.cadeia_e_inteiro("-34", 10), "|")
    escreva(t.cadeia_e_inteiro("+5", 10), "|")
    escreva(t.cadeia_e_inteiro("0", 10), "|")
    escreva(t.cadeia_e_inteiro("007", 10), "|")
    escreva(t.cadeia_e_inteiro("", 10), "|")
    escreva(t.cadeia_e_inteiro("-", 10), "|")
    escreva(t.cadeia_e_inteiro("1.5", 10), "|")
    escreva(t.cadeia_e_inteiro(" 5", 10), "|")
    escreva(t.cadeia_e_inteiro("5 ", 10), "|")
    escreva(t.cadeia_e_inteiro("12\n", 10), "|")
    escreva(t.cadeia_e_inteiro("12\n\n", 10), "|")
    escreva(t.cadeia_e_inteiro("\t7", 10), "|")
    escreva(t.cadeia_e_inteiro("a", 10), "|")
    escreva(t.cadeia_e_inteiro("1 2", 10), "|")
    escreva(t.cadeia_e_inteiro("--1", 10), "|")
    escreva(t.cadeia_e_inteiro("99999999999", 10), "|")
    escreva(t.cadeia_e_inteiro("0b101", 10), "|")
    escreva(t.cadeia_e_inteiro("0x1F", 10), "|")
    escreva(t.cadeia_e_inteiro("verdadeiro", 10), "|")
  }
}
