// Gera os 500 programas aleatórios do conjunto aleatorios-bits, com foco nos operadores bit a bit.
//   node verificacao/gerar-aleatorios.mjs
// As sementes são fixas: o resultado é sempre o mesmo, e cada programa se chama SEMENTE-NUMERO.por.
// Nem todos são válidos, de propósito: o app também precisa recusar o que o Portugol Studio recusa.
import fs from "node:fs";
import path from "node:path";

const SEMENTES = [11, 62, 93, 124, 155];
const POR_SEMENTE = 100;
const destino = path.join(import.meta.dirname, "programas", "aleatorios-bits");

const BIT_A_BIT = ["&", "|", "^", "<<", ">>"];
const ARITMETICOS = ["+", "-", "*", "/", "%"];
const COMPARACOES = ["==", "!=", "<", ">", "<=", ">="];

/** Um gerador congruencial linear, para não depender do Math.random, que não aceita semente. */
function criaSorteio(semente) {
  let estado = semente * 7919 + 13;
  const fracao = () => (estado = (estado * 1103515245 + 12345) % 2147483648) / 2147483648;
  const ate = (limite) => Math.floor(fracao() * limite);
  return { fracao, ate, um: (lista) => lista[ate(lista.length)] };
}

function geraProgramas(semente) {
  const { fracao, ate, um } = criaSorteio(semente);
  const lista = (tamanho, item) => Array.from({ length: tamanho }, item);

  const hexadecimal = () => `0x${lista(1 + ate(6), () => um([..."0123456789abcdefABCDEF"])).join("")}`;

  const valor = () =>
    um([
      "a", "b", "c", "7", "2", "1", "31", "33", hexadecimal(), hexadecimal(),
      "v[1]", "v[a & 1]", "N", "M", "f(a)", "G", "a",
    ]);

  /** Uma conta com inteiros. Em 65% das vezes, o operador é bit a bit. */
  function inteira(profundidade) {
    if (profundidade <= 0) return valor();
    const forma = ate(10);
    if (forma < 1) {
      return um(["~", "-", "~-", "-~", "+"]) + (fracao() < 0.6 ? valor() : `(${inteira(profundidade - 1)})`);
    }
    if (forma < 3) return `(${inteira(profundidade - 1)})`;
    return `${inteira(profundidade - 1)} ${fracao() < 0.65 ? um(BIT_A_BIT) : um(ARITMETICOS)} ${inteira(profundidade - 1)}`;
  }

  /** Sem os parênteses, muitas comparações são recusadas: a & 1 == 0. */
  const quaseSempreEntreParenteses = (expressao) => (fracao() < 0.85 ? `(${expressao})` : expressao);

  function logica(profundidade) {
    const forma = ate(6);
    if (forma < 4) {
      return `${quaseSempreEntreParenteses(inteira(profundidade))} ${um(COMPARACOES)} ${quaseSempreEntreParenteses(inteira(profundidade))}`;
    }
    if (forma < 5) return `${logica(profundidade - 1)} ${um(["e", "ou"])} ${logica(profundidade - 1)}`;
    return `nao (${logica(profundidade - 1)})`;
  }

  /** Um comando que usa as contas e mostra o resultado. O # vira um número, para os vetores terem nomes diferentes. */
  function comando() {
    switch (ate(13)) {
      case 0:
      case 1:
      case 2:
        return `escreva(${inteira(3)}, "|")`;
      case 3:
        return `escreva("t", ${inteira(1)}, ${logica(1)}, "|")`;
      case 4:
        return `a ${um(["+=", "-=", "*=", "="])} ${inteira(2)}\nescreva(a, "|")`;
      case 5:
        return `x ${um(["+=", "-=", "="])} ${fracao() < 0.6 ? `(${inteira(2)})` : inteira(1)}\nescreva(x, "|")`;
      case 6:
        return `se (${logica(2)}) { escreva("S") } senao { escreva("N") }`;
      case 7: {
        const escolhido = fracao() < 0.5 ? `(${inteira(1)})` : inteira(1);
        const caso = fracao() < 0.5 ? `(${inteira(1)})` : um([hexadecimal(), "~1", "1 << 1", "1 | 2", "2", "3"]);
        return `escolha (${escolhido}) { caso ${caso}: escreva("A") pare caso contrario: escreva("C") }`;
      }
      case 8: {
        const tamanho = `${um(["1", "2", "3", "N", "0x2", "~1", "8"])} ${um([...BIT_A_BIT, ...ARITMETICOS])} ${um(["1", "2", "3", "N", "~2", "9"])}`;
        const valores = fracao() < 0.4 ? ` = {${lista(1 + ate(5), (_, i) => i).join(", ")}}` : "";
        return `inteiro w#[${tamanho}]${valores}\nescreva("w|")`;
      }
      case 9:
        return `s ${um(["+=", "="])} ${um(["", '"t" + '])}(${inteira(1)})\nescreva(s, "|")`;
      case 10:
        return `escreva(~f(${inteira(1)}), "|")`;
      case 11:
        return `v[${um(["1 & 1", "0", "~-1", "1 >> 1", "1 ^ 1"])}] = ${inteira(2)}\nescreva(v[0], "|", v[1], "|")`;
      default:
        return `escreva(a++ ${um(BIT_A_BIT)} ${inteira(1)}, "|", a, "|")`;
    }
  }

  return lista(POR_SEMENTE, () => {
    let vetores = 0;
    const comandos = lista(1 + ate(3), comando).map((texto) => texto.replace("#", () => String(vetores++)));
    // Uma global não enxerga as variáveis de inicio: se o valor sorteado citar alguma, entra uma conta fixa
    const constantes = [`const inteiro N = ${um(["2", "3", "0x4"])}`, `const inteiro M = ${um(["-2", "-0x5", "6"])}`];
    const global = `inteiro G = ${valor().replace(/.*[vfabcGNM].*/, "~3 & 0xF")}`;
    const funcao = `funcao inteiro f(inteiro q)\n{\nretorne ${um(["q | 1", "~q", "q >> 1", "q & 0xF ^ 2"])}\n}`;
    const variaveis = `inteiro a = ${ate(40)}, b = ${um(["-7", "0xF", "3"])}, c = ${1 + ate(5)}\ninteiro v[] = {4, 1}\nreal x = 1.5\ncadeia s = "s"`;
    return `programa\n{\n${constantes.join("\n")}\n${global}\n${funcao}\nfuncao inicio()\n{\n${variaveis}\n${comandos.join("\n")}\n}\n}\n`;
  });
}

fs.rmSync(destino, { recursive: true, force: true });
fs.mkdirSync(destino, { recursive: true });
for (const semente of SEMENTES) {
  geraProgramas(semente).forEach((codigo, i) => {
    fs.writeFileSync(path.join(destino, `${semente}-${String(i).padStart(2, "0")}.por`), codigo);
  });
}
console.log(`${SEMENTES.length * POR_SEMENTE} programas em ${path.relative(process.cwd(), destino)}`);
