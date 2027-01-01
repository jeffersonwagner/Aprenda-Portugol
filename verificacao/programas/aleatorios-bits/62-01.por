programa
{
const inteiro N = 2
const inteiro M = -2
inteiro G = ~3 & 0xF
funcao inteiro f(inteiro q)
{
retorne q >> 1
}
funcao inicio()
{
inteiro a = 12, b = 0xF, c = 4
inteiro v[] = {4, 1}
real x = 1.5
cadeia s = "s"
escreva(f(a) & 0x1f17C ^ v[a & 1] & 0x90 << c << 7 | 1 ^ f(a), "|")
escreva(f(a) - 0xCdb7EA ^ 2 | a << 7 ^ 0x0a >> v[a & 1] / 33, "|")
escreva(a++ & a * 0xFeE, "|", a, "|")
}
}
