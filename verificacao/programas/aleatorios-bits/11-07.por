programa
{
const inteiro N = 0x4
const inteiro M = 6
inteiro G = 7
funcao inteiro f(inteiro q)
{
retorne q & 0xF ^ 2
}
funcao inicio()
{
inteiro a = 35, b = 0xF, c = 1
inteiro v[] = {4, 1}
real x = 1.5
cadeia s = "s"
escreva(~f(v[a & 1] << b), "|")
}
}
