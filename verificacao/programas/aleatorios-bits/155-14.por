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
inteiro a = 24, b = -7, c = 4
inteiro v[] = {4, 1}
real x = 1.5
cadeia s = "s"
escreva(-~v[a & 1], "|")
s = "t" + (a + 0x28a)
escreva(s, "|")
escreva(~f(a | G), "|")
}
}
