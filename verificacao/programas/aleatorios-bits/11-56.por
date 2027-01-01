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
v[0] = (v[a & 1]) << a >> 33
escreva(v[0], "|", v[1], "|")
escreva(~f(v[a & 1] & f(a)), "|")
}
}
