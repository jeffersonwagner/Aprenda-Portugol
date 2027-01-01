programa
{
  inclua biblioteca Tipos --> t

  funcao inicio()
  {
    escreva(t.real_para_cadeia(1.5), "|")
    escreva(t.real_para_inteiro(1.5), "|")
    escreva(t.real_para_cadeia(-1.5), "|")
    escreva(t.real_para_inteiro(-1.5), "|")
    escreva(t.real_para_cadeia(2), "|")
    escreva(t.real_para_inteiro(2), "|")
    escreva(t.real_para_cadeia(0.1 + 0.2), "|")
    escreva(t.real_para_inteiro(0.1 + 0.2), "|")
    escreva(t.real_para_cadeia(10000000.0), "|")
    escreva(t.real_para_inteiro(10000000.0), "|")
    escreva(t.real_para_cadeia(0.0001), "|")
    escreva(t.real_para_inteiro(0.0001), "|")
    escreva(t.real_para_cadeia(-0.0), "|")
    escreva(t.real_para_inteiro(-0.0), "|")
    escreva(t.real_para_cadeia(1.0/3), "|")
    escreva(t.real_para_inteiro(1.0/3), "|")
    escreva(t.real_para_cadeia(3000000000.0), "|")
    escreva(t.real_para_inteiro(3000000000.0), "|")
    escreva(t.real_para_cadeia(-3000000000.0), "|")
    escreva(t.real_para_inteiro(-3000000000.0), "|")
    escreva(t.real_para_cadeia(0.999999), "|")
    escreva(t.real_para_inteiro(0.999999), "|")
  }
}
