#!/bin/bash
# Baixa e compila o núcleo oficial do Portugol Studio e copia os exemplos
# oficiais para programas/exemplos-oficiais. Precisa de git, Java (JDK) e Maven.
#
# Para usar uma cópia do Portugol Studio que você já tem:
#   PORTUGOL_STUDIO=/caminho/do/Portugol-Studio ./preparar.sh
set -euo pipefail
cd "$(dirname "$0")"
AQUI=$PWD
CACHE=$AQUI/.cache
VERSAO=5640a2e95de1c5d63c11f453c324812b4d6a8f6c
STUDIO=${PORTUGOL_STUDIO:-$CACHE/Portugol-Studio}

mkdir -p "$CACHE"
if [ ! -d "$STUDIO" ]; then
  git init -q "$STUDIO"
  git -C "$STUDIO" fetch -q --depth 1 https://github.com/UNIVALI-LITE/Portugol-Studio.git "$VERSAO"
  git -C "$STUDIO" checkout -q FETCH_HEAD
fi
if [ "$(git -C "$STUDIO" rev-parse HEAD)" != "$VERSAO" ]; then
  echo "Aviso: $STUDIO não está no commit $VERSAO; os resultados podem mudar." >&2
fi

mvn -q -f pom.xml dependency:copy-dependencies -DoutputDirectory="$CACHE/lib"

rm -rf "$CACHE/classes"
mkdir -p "$CACHE/classes"
(
  cd "$STUDIO"
  find core/src/main/java console/src/main/java -name '*.java' > "$CACHE/fontes.txt"
  javac -nowarn -encoding UTF-8 -d "$CACHE/classes" -cp "$CACHE/lib/*" @"$CACHE/fontes.txt"
  cp -r core/src/main/resources/* console/src/main/resources/* "$CACHE/classes/"
)
javac -encoding UTF-8 -d "$CACHE/classes" -cp "$CACHE/classes:$CACHE/lib/*" Lote.java

# As sete pastas de exemplos dedicadas à linguagem, em dois conjuntos: sem e com
# biblioteca. Os que sorteiam números mudam a cada execução e ficam de fora. Os
# arquivos misturam UTF-8 e ISO-8859-1.
rm -rf programas/exemplos-oficiais programas/exemplos-bibliotecas programas/exemplos-tipos
mkdir -p programas/exemplos-oficiais programas/exemplos-bibliotecas programas/exemplos-tipos
EXEMPLOS=$STUDIO/ide/src/main/assets/exemplos
copia() { iconv -f utf-8 -t utf-8 "$1" > "$2" 2>/dev/null || iconv -f iso-8859-1 -t utf-8 "$1" > "$2"; }
for pasta in algoritmos_sequenciais desvios_condicionais entrada_saida lacos_repeticao \
  operacoes_aritmeticas subrotinas vetores_matrizes; do
  find "$EXEMPLOS/$pasta" -name '*.por' | while read -r arquivo; do
    nome=$pasta-$(basename "$arquivo")
    destino=programas/exemplos-oficiais/$nome
    copia "$arquivo" "$destino"
    if grep -q 'sorteia' "$destino"; then
      rm "$destino"
      echo "Fora da comparação, sorteia números: $nome"
    elif grep -qE '^\s*inclua' "$destino"; then
      mv "$destino" programas/exemplos-bibliotecas/
    fi
  done
done

# Os exemplos da biblioteca Tipos. tipos/logico e graficos/varios ficam de fora
# porque não compilam nem no Portugol Studio. Os outros que a usam precisam de
# Graficos e de mais bibliotecas que o app não tem.
for nome in inteiro real; do
  copia "$EXEMPLOS/bibliotecas/tipos/$nome.por" "programas/exemplos-tipos/$nome.por"
done
echo "Pronto: $(ls programas/exemplos-oficiais | wc -l) exemplos sem biblioteca e" \
  "$(ls programas/exemplos-bibliotecas | wc -l) com biblioteca, mais $(ls programas/exemplos-tipos | wc -l) da Tipos."
