programa
{
  inclua biblioteca Util --> u
  funcao f(inteiro v[], inteiro m[][])
  {
    escreva(u.numero_elementos(v), u.numero_linhas(m), u.numero_colunas(m))
  }
  funcao inicio()
  {
    inteiro v[4], m[2][5]
    f(v, m)
  }
}
