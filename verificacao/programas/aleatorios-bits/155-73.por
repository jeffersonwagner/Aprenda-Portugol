programa
{
const inteiro N = 2
const inteiro M = -2
inteiro G = ~3 & 0xF
funcao inteiro f(inteiro q)
{
retorne ~q
}
funcao inicio()
{
inteiro a = 6, b = 0xF, c = 4
inteiro v[] = {4, 1}
real x = 1.5
cadeia s = "s"
escreva(a & 0xFd0eD + f(a) >> a ^ v[1] << G >> (b), "|")
escreva(a++ & (7), "|", a, "|")
escreva(-G, "|")
}
}
