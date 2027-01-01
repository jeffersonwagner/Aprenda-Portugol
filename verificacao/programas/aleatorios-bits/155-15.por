programa
{
const inteiro N = 0x4
const inteiro M = 6
inteiro G = ~3 & 0xF
funcao inteiro f(inteiro q)
{
retorne q & 0xF ^ 2
}
funcao inicio()
{
inteiro a = 26, b = 0xF, c = 2
inteiro v[] = {4, 1}
real x = 1.5
cadeia s = "s"
escolha ((f(a) >> M)) { caso (G / 31): escreva("A") pare caso contrario: escreva("C") }
s += (1 << a)
escreva(s, "|")
}
}
