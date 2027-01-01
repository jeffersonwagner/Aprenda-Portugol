programa
{
const inteiro N = 0x4
const inteiro M = -2
inteiro G = ~3 & 0xF
funcao inteiro f(inteiro q)
{
retorne q | 1
}
funcao inicio()
{
inteiro a = 19, b = 3, c = 4
inteiro v[] = {4, 1}
real x = 1.5
cadeia s = "s"
escreva(a++ & ~(v[a & 1]), "|", a, "|")
escreva((1 & a) >> (-~(33)), "|")
escreva(7 >> 0x21c - b >> N << ~-0x06a9, "|")
}
}
