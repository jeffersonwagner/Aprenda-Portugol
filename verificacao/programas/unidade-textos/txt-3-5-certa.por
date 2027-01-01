programa
{
  inclua biblioteca Texto --> tx

  funcao inicio()
  {
    cadeia resposta
    leia(resposta)
    se (tx.caixa_baixa(resposta) == "sim")
    {
      escreva("Confirmado")
    }
  }
}
