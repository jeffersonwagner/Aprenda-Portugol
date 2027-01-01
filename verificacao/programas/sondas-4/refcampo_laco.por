programa
{
  funcao f(inteiro &r)
  {
    r = r + 1
  }
  funcao inicio()
  {
    para (inteiro i = 0; i < 3; i++)
    {
      inteiro x
      se (i == 0) { x = 10 }
      f(x)
      escreva(x, " ")
    }
  }
}
