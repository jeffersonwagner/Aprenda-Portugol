programa
{
const inteiro N = 3
const inteiro M = 6
inteiro G = ~3 & 0xF
funcao inteiro f(inteiro q)
{
retorne q & 0xF ^ 2
}
funcao inicio()
{
inteiro a = 6, b = 3, c = 2
inteiro v[] = {4, 1}
real x = 1.5
cadeia s = "s"
escreva(M << b & 31 | M | (31 & c), "|")
escreva(~f(+(0xB)), "|")
escreva(a++ & G - 7, "|", a, "|")
}
}
