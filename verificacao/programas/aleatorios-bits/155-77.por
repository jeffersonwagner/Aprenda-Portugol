programa
{
const inteiro N = 0x4
const inteiro M = 6
inteiro G = ~3 & 0xF
funcao inteiro f(inteiro q)
{
retorne q >> 1
}
funcao inicio()
{
inteiro a = 1, b = 0xF, c = 1
inteiro v[] = {4, 1}
real x = 1.5
cadeia s = "s"
escreva(33 | f(a) & 31 >> 33 << G << 1 >> b + 1, "|")
escolha (v[1] % 1) { caso (0xfB1B >> c): escreva("A") pare caso contrario: escreva("C") }
escreva(a++ << v[1] ^ M, "|", a, "|")
}
}
