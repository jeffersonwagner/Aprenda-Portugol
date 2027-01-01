programa
{
const inteiro N = 3
const inteiro M = 6
inteiro G = ~3 & 0xF
funcao inteiro f(inteiro q)
{
retorne q & 0xF ^ 2
}
funcao inicio()
{
inteiro a = 11, b = -7, c = 1
inteiro v[] = {4, 1}
real x = 1.5
cadeia s = "s"
se ((G & f(a)) <= (1 | 7) e (v[1] << b) >= ((M))) { escreva("S") } senao { escreva("N") }
escreva((33 & 31) - -(f(a) % 0xa3b), "|")
}
}
