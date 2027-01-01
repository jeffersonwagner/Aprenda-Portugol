programa
{
  inclua biblioteca Texto --> tx

  funcao inicio()
  {
    cadeia resposta
    leia(resposta)
    se (tx.caixa_alta(resposta) == "sim")
    {
      escreva("Confirmado")
    }
  }
}
