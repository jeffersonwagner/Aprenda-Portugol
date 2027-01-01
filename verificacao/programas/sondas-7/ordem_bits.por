programa
{
  funcao inicio()
  {
    inteiro a = 12, b = 10, c = 3
    escreva(a | b & c, "|")
    escreva(a & b | c, "|")
    escreva(a ^ b & c, "|")
    escreva(a & b ^ c, "|")
    escreva(a | b ^ c, "|")
    escreva(a ^ b | c, "|")
    escreva(a | 1 << 2, "|")
    escreva(1 << 2 | a, "|")
    escreva(a & 1 << 3, "|")
    escreva(a >> 1 & 1, "|")
    escreva(a << 1 >> 2, "|")
    escreva(a >> 2 << 1, "|")
    escreva(a ^ 1 << 1, "|")
    escreva(1 << 1 ^ a, "|")
    escreva(a & b & c, "|")
    escreva(a | b | c, "|")
    escreva(a << 1 << 2, "|")
    escreva(100 >> 1 >> 2, "|")
    escreva(a & b << 1 | c ^ 1, "|")
  }
}
