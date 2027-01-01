programa
{
const inteiro N = 3
const inteiro M = 6
inteiro G = 0x9
funcao inteiro f(inteiro q)
{
retorne q & 0xF ^ 2
}
funcao inicio()
{
inteiro a = 18, b = 0xF, c = 5
inteiro v[] = {4, 1}
real x = 1.5
cadeia s = "s"
s += (2 + f(a))
escreva(s, "|")
}
}
