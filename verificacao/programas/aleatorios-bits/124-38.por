programa
{
const inteiro N = 0x4
const inteiro M = -0x5
inteiro G = 2
funcao inteiro f(inteiro q)
{
retorne q & 0xF ^ 2
}
funcao inicio()
{
inteiro a = 8, b = 3, c = 5
inteiro v[] = {4, 1}
real x = 1.5
cadeia s = "s"
escolha ((c | 0xF1F)) { caso 3: escreva("A") pare caso contrario: escreva("C") }
escreva(~f(c << 1), "|")
}
}
