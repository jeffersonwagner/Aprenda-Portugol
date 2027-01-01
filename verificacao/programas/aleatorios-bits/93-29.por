programa
{
const inteiro N = 0x4
const inteiro M = -2
inteiro G = ~3 & 0xF
funcao inteiro f(inteiro q)
{
retorne q & 0xF ^ 2
}
funcao inicio()
{
inteiro a = 33, b = 0xF, c = 5
inteiro v[] = {4, 1}
real x = 1.5
cadeia s = "s"
escreva(-(a ^ 7) / f(a) + v[1] >> a << a, "|")
}
}
