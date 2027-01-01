programa
{
  inclua biblioteca Texto --> tx

  funcao inicio()
  {
    cadeia resposta
    leia(resposta)
    se (tx.substituir(resposta) == "sim")
    {
      escreva("Confirmado")
    }
  }
}
