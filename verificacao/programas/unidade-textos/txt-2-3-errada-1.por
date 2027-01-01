programa
{
  inclua biblioteca Texto --> tx

  funcao inicio()
  {
    cadeia t = "sol"
    inteiro n = tx.numero_caracteres(t)
    para (inteiro i = 0; i <= n; i++)
    {
      escreva(tx.obter_caracter(t, i), "-")
    }
  }
}
