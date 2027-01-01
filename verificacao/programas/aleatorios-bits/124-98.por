programa
{
const inteiro N = 3
const inteiro M = -2
inteiro G = ~3 & 0xF
funcao inteiro f(inteiro q)
{
retorne q >> 1
}
funcao inicio()
{
inteiro a = 2, b = 0xF, c = 3
inteiro v[] = {4, 1}
real x = 1.5
cadeia s = "s"
v[1 >> 1] = -~v[1]
escreva(v[0], "|", v[1], "|")
escreva(~f(c ^ v[a & 1]), "|")
}
}
