programa
{
  inclua biblioteca Util --> u
  inclua biblioteca Texto --> tx
  inclua biblioteca Matematica --> mat

  funcao inicio()
  {
    cadeia s = "Sim"
    escreva(tx.caixa_baixa(s) == "sim", " ", "sim" == tx.caixa_baixa(s), " ", tx.caixa_baixa(s) != "sim")
  }
}
