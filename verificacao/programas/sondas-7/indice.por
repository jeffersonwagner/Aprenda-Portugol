programa
{
  funcao inicio()
  {
    inteiro v[] = {4, 5, 6, 7}
    escreva(v[1 << 1], v[3 & 1], v[~-3], v[0x3])
    v[1 | 2] = 0x20
    escreva(v[3])
  }
}
