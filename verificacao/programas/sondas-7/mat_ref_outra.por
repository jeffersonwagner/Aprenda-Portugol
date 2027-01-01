programa
{
  funcao inteiro r(inteiro &x)
  {
    x = x + 1
    retorne x
  }

  funcao inicio()
  {
    inteiro a = 1, b = 1, z = r(a)
    inteiro m[1][1] = {{r(b)}}
    escreva(m[0][0], b, z)
  }
}
