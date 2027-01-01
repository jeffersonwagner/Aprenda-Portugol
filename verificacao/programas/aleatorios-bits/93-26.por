programa
{
const inteiro N = 3
const inteiro M = -2
inteiro G = 1
funcao inteiro f(inteiro q)
{
retorne q & 0xF ^ 2
}
funcao inicio()
{
inteiro a = 39, b = 0xF, c = 3
inteiro v[] = {4, 1}
real x = 1.5
cadeia s = "s"
v[1 >> 1] = ((f(a)))
escreva(v[0], "|", v[1], "|")
s += ((a))
escreva(s, "|")
x -= (G * v[a & 1] >> v[1] + c)
escreva(x, "|")
}
}
