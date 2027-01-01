programa
{
  inclua biblioteca Util --> u
  inclua biblioteca Texto --> tx
  inclua biblioteca Matematica --> mat

  funcao inicio()
  {
    inteiro t = u.tempo_decorrido()
    u.aguarde(60)
    escreva(u.tempo_decorrido() - t >= 59, u.tempo_decorrido() - t < 3000)
  }
}
