programa
{
const inteiro N = 3
const inteiro M = -0x5
inteiro G = 7
funcao inteiro f(inteiro q)
{
retorne q & 0xF ^ 2
}
funcao inicio()
{
inteiro a = 13, b = 0xF, c = 1
inteiro v[] = {4, 1}
real x = 1.5
cadeia s = "s"
escreva(~f((f(a))), "|")
v[0] = G ^ 1 | 33 << f(a)
escreva(v[0], "|", v[1], "|")
escreva(a++ << 31 & 7, "|", a, "|")
}
}
