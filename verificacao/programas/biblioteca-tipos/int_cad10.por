programa
{
  inclua biblioteca Tipos --> t

  funcao inicio()
  {
    escreva(t.inteiro_para_cadeia(0, 10), "|")
    escreva(t.inteiro_para_cadeia(-5, 10), "|")
    escreva(t.inteiro_para_cadeia(2147483647, 10), "|")
    escreva(t.inteiro_para_cadeia(-2147483647 - 1, 10), "|")
    escreva(t.inteiro_para_cadeia(3.9, 10), "|")
  }
}
