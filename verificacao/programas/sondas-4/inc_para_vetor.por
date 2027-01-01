programa
{
  funcao inicio()
  {
    inteiro v[2]
    para (inteiro i = 0; i < 4; i++) { v[i % 2]++ }
    escreva(v[0], v[1])
  }
}
