programa
{
const inteiro N = 0x4
const inteiro M = -0x5
inteiro G = ~3 & 0xF
funcao inteiro f(inteiro q)
{
retorne q | 1
}
funcao inicio()
{
inteiro a = 15, b = 0xF, c = 2
inteiro v[] = {4, 1}
real x = 1.5
cadeia s = "s"
escreva((0xF4a * v[a & 1] & v[a & 1] << b), "|")
escreva((f(a) % a) ^ (v[a & 1] << b), "|")
}
}
