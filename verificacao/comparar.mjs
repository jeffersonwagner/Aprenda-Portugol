// Compara o interpretador do app com as saídas do núcleo oficial em resultados/.
//   node verificacao/comparar.mjs                      versão atual do código
//   node verificacao/comparar.mjs --versao e24cd32     interpretador de outro commit
//   node verificacao/comparar.mjs sondas-1 sondas-2    só alguns conjuntos
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import { createServer } from "vite";

const aqui = import.meta.dirname;
const raiz = path.dirname(aqui);
const { values, positionals } = parseArgs({
  options: { versao: { type: "string" } },
  allowPositionals: true,
});

function pastaDoCodigo(versao) {
  if (!versao) return raiz;
  const commit = execFileSync("git", ["rev-parse", "--verify", `${versao}^{commit}`], { cwd: raiz, encoding: "utf8" }).trim();
  const destino = path.join(aqui, ".cache", "versoes", commit);
  fs.mkdirSync(destino, { recursive: true });
  const tar = execFileSync("git", ["archive", commit, "src/lib/portugol"], { cwd: raiz });
  execFileSync("tar", ["-x", "-C", destino], { input: tar });
  return destino;
}

async function carregaInterpretador(pasta) {
  const vite = await createServer({
    root: pasta,
    configFile: false,
    logLevel: "error",
    server: { middlewareMode: true, watch: null, ws: false },
    optimizeDeps: { noDiscovery: true },
  });
  const modulo = await vite.ssrLoadModule("/src/lib/portugol/index.ts");
  await vite.close();
  return modulo.execute;
}

// O mesmo critério da correção dos desafios: linha a linha, sem os espaços das pontas.
const normaliza = (texto) => texto.split("\n").map((linha) => linha.trim()).join("\n").trim();
const curto = (texto) => JSON.stringify(texto).slice(0, 100);

function compara(execute, conjunto) {
  const pasta = path.join(aqui, "programas", conjunto);
  const total = { iguais: 0, exatas: 0, recusadosPelosDois: 0 };
  const diferencas = [];
  const linhas = fs.readFileSync(path.join(aqui, "resultados", `${conjunto}.jsonl`), "utf8").trim().split("\n");
  for (const oficial of linhas.map((linha) => JSON.parse(linha))) {
    const codigo = fs.readFileSync(path.join(pasta, `${oficial.nome}.por`), "utf8");
    if (oficial.falha || oficial.timeout) {
      diferencas.push([oficial.nome, "sem resultado do núcleo oficial"]);
      continue;
    }
    const app = execute(codigo, oficial.lidos ?? []);
    if (oficial.naoCompila) {
      if (app.error && app.output === "") total.recusadosPelosDois++;
      else diferencas.push([oficial.nome, `só o oficial recusa: ${oficial.erros[0]?.split("\n")[0].slice(0, 160)}`]);
    } else if (Boolean(oficial.erroExecucao) === Boolean(app.error) && normaliza(app.output) === normaliza(oficial.saida)) {
      total.iguais++;
      if (app.output === oficial.saida) total.exatas++;
    } else if (app.error && !oficial.erroExecucao) {
      diferencas.push([oficial.nome, `só o app acusa erro: ${app.error}`]);
    } else {
      diferencas.push([oficial.nome, `oficial ${curto(oficial.saida)}, app ${curto(app.output)}`]);
    }
  }
  return { total, diferencas };
}

const execute = await carregaInterpretador(pastaDoCodigo(values.versao));
const conjuntos = positionals.length
  ? positionals
  : fs.readdirSync(path.join(aqui, "resultados")).map((arquivo) => path.parse(arquivo).name).sort();

for (const conjunto of conjuntos) {
  if (!fs.existsSync(path.join(aqui, "programas", conjunto))) {
    console.log(`${conjunto}: programas ausentes, rode verificacao/preparar.sh`);
    continue;
  }
  const { total, diferencas } = compara(execute, conjunto);
  console.log(
    `${conjunto}: ${total.iguais} com a mesma saída (${total.exatas} caractere por caractere), ` +
      `${total.recusadosPelosDois} recusados pelos dois, ${diferencas.length} diferentes`,
  );
  for (const [nome, motivo] of diferencas) console.log(`  ${nome}: ${motivo}`);
}
