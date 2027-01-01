programa
{
  inclua biblioteca Texto --> tx

  funcao inicio()
  {
    cadeia palavra = "banana"
    inteiro total = 0
    para (inteiro i = 0; i < tx.numero_caracteres(palavra); i++)
    {
    se (tx.obter_caracter(palavra, i) == 'a')
    {
    total++
    }
    }
    escreva(total)
  }
}
