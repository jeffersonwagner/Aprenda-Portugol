programa
{
const inteiro N = 3
const inteiro M = 6
inteiro G = ~3 & 0xF
funcao inteiro f(inteiro q)
{
retorne ~q
}
funcao inicio()
{
inteiro a = 9, b = 3, c = 3
inteiro v[] = {4, 1}
real x = 1.5
cadeia s = "s"
escreva((v[a & 1] ^ G) | c ^ a & 0xB % v[1], "|")
escreva("t", 33 >> 2, (f(a) / 0x65eD4) == ~-(0xF0), "|")
x = 0x00 | 2
escreva(x, "|")
}
}
