programa
{
const inteiro N = 2
const inteiro M = -2
inteiro G = 33
funcao inteiro f(inteiro q)
{
retorne ~q
}
funcao inicio()
{
inteiro a = 1, b = 0xF, c = 3
inteiro v[] = {4, 1}
real x = 1.5
cadeia s = "s"
s += "t" + (a ^ c)
escreva(s, "|")
escreva(a++ | M | v[1], "|", a, "|")
escreva(0xE | a & f(a) & v[a & 1] << a | 0x8227cd & v[1] | G, "|")
}
}
