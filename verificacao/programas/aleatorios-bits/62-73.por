programa
{
const inteiro N = 0x4
const inteiro M = 6
inteiro G = ~3 & 0xF
funcao inteiro f(inteiro q)
{
retorne q | 1
}
funcao inicio()
{
inteiro a = 8, b = 0xF, c = 5
inteiro v[] = {4, 1}
real x = 1.5
cadeia s = "s"
escreva("t", b & c, (v[a & 1]) == (v[a & 1]) ou (a) == (v[1]) ou (f(a)) != (1), "|")
escreva(a++ >> -~f(a), "|", a, "|")
x += v[a & 1] & f(a)
escreva(x, "|")
}
}
