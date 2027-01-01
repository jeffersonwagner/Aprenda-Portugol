programa
{
  inclua biblioteca Tipos --> t

  funcao inicio()
  {
    escreva(t.inteiro_para_cadeia(0, 2), "|")
    escreva(t.inteiro_para_cadeia(5, 2), "|")
    escreva(t.inteiro_para_cadeia(-1, 2), "|")
    escreva(t.inteiro_para_cadeia(2147483647, 2), "|")
    escreva(t.inteiro_para_cadeia(-2147483647 - 1, 2), "|")
  }
}
