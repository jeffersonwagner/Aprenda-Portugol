programa
{
  inclua biblioteca Util --> u
  inclua biblioteca Texto --> tx
  inclua biblioteca Matematica --> mat

  funcao inicio()
  {
    cadeia s
    leia(s)
    escreva(tx.caixa_alta(s), tx.numero_caracteres(s))
  }
}
