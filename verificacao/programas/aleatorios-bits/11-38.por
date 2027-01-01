programa
{
const inteiro N = 3
const inteiro M = -2
inteiro G = ~3 & 0xF
funcao inteiro f(inteiro q)
{
retorne ~q
}
funcao inicio()
{
inteiro a = 0, b = 0xF, c = 2
inteiro v[] = {4, 1}
real x = 1.5
cadeia s = "s"
escreva(~f(a ^ 7), "|")
escolha (2 + v[a & 1]) { caso 1 << 1: escreva("A") pare caso contrario: escreva("C") }
a -= M >> a ^ 2 << b
escreva(a, "|")
}
}
