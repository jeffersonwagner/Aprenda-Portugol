programa
{
  funcao f(cadeia &r)
  {
    r = "z"
  }
  funcao inicio()
  {
    cadeia x
    inteiro a = 2
    se (a == 1) { x = "q" }
    escreva("[", x, "]")
    f(x)
    escreva(x)
  }
}
