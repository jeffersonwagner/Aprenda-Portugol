programa
{
const inteiro N = 0x4
const inteiro M = -0x5
inteiro G = ~3 & 0xF
funcao inteiro f(inteiro q)
{
retorne q & 0xF ^ 2
}
funcao inicio()
{
inteiro a = 35, b = -7, c = 1
inteiro v[] = {4, 1}
real x = 1.5
cadeia s = "s"
v[1 & 1] = (1 ^ v[1])
escreva(v[0], "|", v[1], "|")
escreva((a >> N | 7 + 33), "|")
escreva(a++ | v[1] | 7, "|", a, "|")
}
}
