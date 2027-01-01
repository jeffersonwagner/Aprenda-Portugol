programa
{
const inteiro N = 0x4
const inteiro M = 6
inteiro G = 1
funcao inteiro f(inteiro q)
{
retorne q & 0xF ^ 2
}
funcao inicio()
{
inteiro a = 37, b = -7, c = 3
inteiro v[] = {4, 1}
real x = 1.5
cadeia s = "s"
escolha ((a & b)) { caso (M - b): escreva("A") pare caso contrario: escreva("C") }
escreva(~f(31 * v[a & 1]), "|")
}
}
