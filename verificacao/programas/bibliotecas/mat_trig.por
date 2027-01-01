programa
{
  inclua biblioteca Util --> u
  inclua biblioteca Texto --> tx
  inclua biblioteca Matematica --> mat

  funcao inicio()
  {
    escreva(mat.seno(0), " ", mat.cosseno(0), " ", mat.tangente(0), "\n", mat.seno(mat.PI / 2), " ", mat.cosseno(mat.PI), " ", mat.tangente(mat.PI / 4), " ", mat.seno(mat.PI))
  }
}
