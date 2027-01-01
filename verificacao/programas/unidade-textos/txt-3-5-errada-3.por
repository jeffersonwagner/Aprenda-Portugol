programa
{
  inclua biblioteca Texto --> tx

  funcao inicio()
  {
    cadeia resposta
    leia(resposta)
    se (tx.numero_caracteres(resposta) == "sim")
    {
      escreva("Confirmado")
    }
  }
}
