programa
{
  inclua biblioteca Util --> u
  inclua biblioteca Texto --> tx
  inclua biblioteca Matematica --> mat

  funcao inicio()
  {
    cadeia s = "amor", r = ""
    para (inteiro i = tx.numero_caracteres(s) - 1; i >= 0; i--) { r += tx.obter_caracter(s, i) }
    escreva(r)
  }
}
