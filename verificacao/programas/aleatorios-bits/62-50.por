programa
{
const inteiro N = 0x4
const inteiro M = 6
inteiro G = ~3 & 0xF
funcao inteiro f(inteiro q)
{
retorne q | 1
}
funcao inicio()
{
inteiro a = 28, b = -7, c = 5
inteiro v[] = {4, 1}
real x = 1.5
cadeia s = "s"
a = 0x0C & N >> M << G
escreva(a, "|")
a -= a << 2 >> a + v[a & 1]
escreva(a, "|")
}
}
