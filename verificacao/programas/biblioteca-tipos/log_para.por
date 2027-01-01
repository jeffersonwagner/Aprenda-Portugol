programa
{
  inclua biblioteca Tipos --> t

  funcao inicio()
  {
    escreva(t.logico_para_cadeia(verdadeiro), "|")
    escreva(t.logico_para_inteiro(verdadeiro), "|")
    escreva(t.logico_para_caracter(verdadeiro), "|")
    escreva(t.logico_para_cadeia(falso), "|")
    escreva(t.logico_para_inteiro(falso), "|")
    escreva(t.logico_para_caracter(falso), "|")
    escreva(t.logico_para_cadeia(1 > 2), "|")
    escreva(t.logico_para_inteiro(1 > 2), "|")
    escreva(t.logico_para_caracter(1 > 2), "|")
  }
}
