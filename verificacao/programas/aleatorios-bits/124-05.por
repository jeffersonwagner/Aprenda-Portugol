programa
{
const inteiro N = 2
const inteiro M = 6
inteiro G = ~3 & 0xF
funcao inteiro f(inteiro q)
{
retorne ~q
}
funcao inicio()
{
inteiro a = 12, b = 3, c = 2
inteiro v[] = {4, 1}
real x = 1.5
cadeia s = "s"
escolha (((v[1]))) { caso 1 << 1: escreva("A") pare caso contrario: escreva("C") }
escolha ((1 << 7)) { caso (0xBedD6 * G): escreva("A") pare caso contrario: escreva("C") }
escreva((v[1]) >> v[a & 1] & a & v[1] & v[a & 1] + 2 + f(a), "|")
}
}
