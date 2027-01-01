programa
{
  inclua biblioteca Texto --> tx

  funcao inicio()
  {
    cadeia palavra
    leia(palavra)
    para (inteiro i = tx.numero_caracteres(palavra) - 1; i >= 0; i--)
    {
      escreva(tx.obter_caracter(palavra, i))
    }
  }
}
