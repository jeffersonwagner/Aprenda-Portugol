programa
{
const inteiro N = 2
const inteiro M = 6
inteiro G = ~3 & 0xF
funcao inteiro f(inteiro q)
{
retorne q & 0xF ^ 2
}
funcao inicio()
{
inteiro a = 38, b = -7, c = 1
inteiro v[] = {4, 1}
real x = 1.5
cadeia s = "s"
v[~-1] = v[a & 1] & 0x3E05 ^ 1 & N
escreva(v[0], "|", v[1], "|")
}
}
