programa
{
  inclua biblioteca Util --> u
  inclua biblioteca Texto --> tx
  inclua biblioteca Matematica --> mat

  funcao inicio()
  {
    logico ok = verdadeiro, um = falso, tres = falso
    para (inteiro i = 0; i < 500; i++) {
      inteiro n = u.sorteia(1, 3)
      se (n < 1 ou n > 3) { ok = falso }
      se (n == 1) { um = verdadeiro }
      se (n == 3) { tres = verdadeiro }
    }
    escreva(ok, um, tres)
  }
}
