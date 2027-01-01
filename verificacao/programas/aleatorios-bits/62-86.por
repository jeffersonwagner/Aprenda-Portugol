programa
{
const inteiro N = 3
const inteiro M = -0x5
inteiro G = ~3 & 0xF
funcao inteiro f(inteiro q)
{
retorne q >> 1
}
funcao inicio()
{
inteiro a = 7, b = -7, c = 2
inteiro v[] = {4, 1}
real x = 1.5
cadeia s = "s"
escreva(~(~c ^ f(a) + f(a)), "|")
a += ~-v[a & 1] >> 31 - M
escreva(a, "|")
v[1 & 1] = M * N * a ^ M
escreva(v[0], "|", v[1], "|")
}
}
