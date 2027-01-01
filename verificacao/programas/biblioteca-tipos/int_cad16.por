programa
{
  inclua biblioteca Tipos --> t

  funcao inicio()
  {
    escreva(t.inteiro_para_cadeia(0, 16), "|")
    escreva(t.inteiro_para_cadeia(255, 16), "|")
    escreva(t.inteiro_para_cadeia(-1, 16), "|")
    escreva(t.inteiro_para_cadeia(2147483647, 16), "|")
    escreva(t.inteiro_para_cadeia(-2147483647 - 1, 16), "|")
    escreva(t.inteiro_para_cadeia(48879, 16), "|")
  }
}
