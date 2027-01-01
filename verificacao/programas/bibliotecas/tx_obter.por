programa
{
  inclua biblioteca Util --> u
  inclua biblioteca Texto --> tx
  inclua biblioteca Matematica --> mat

  funcao inicio()
  {
    cadeia s = "abc"
    para (inteiro i = 0; i < tx.numero_caracteres(s); i++) { escreva(tx.obter_caracter(s, i), "-") }
  }
}
