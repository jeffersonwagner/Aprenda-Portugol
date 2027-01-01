programa
{
  inclua biblioteca Util --> u
  inclua biblioteca Texto --> tx
  inclua biblioteca Matematica --> mat

  funcao inicio()
  {
    inteiro v[] = {5, 6, 7}
    para (inteiro i = 0; i < u.numero_elementos(v); i++) { escreva(v[i], " ") }
  }
}
