#!/bin/bash
# Roda os programas no núcleo oficial e grava as saídas em resultados/.
#   ./oficial.sh             todos os conjuntos
#   ./oficial.sh sondas-1    só um conjunto
set -euo pipefail
cd "$(dirname "$0")"
CACHE=$PWD/.cache
[ -f "$CACHE/classes/Lote.class" ] || { echo "Rode ./preparar.sh antes." >&2; exit 1; }
CP=$CACHE/classes:$(find "$CACHE/lib" -name '*.jar' | sort | tr '\n' ':')
PROCESSOS=$(nproc 2>/dev/null || echo 4)
[ "$PROCESSOS" -gt 8 ] && PROCESSOS=8

[ $# -gt 0 ] || set -- $(ls programas)
for conjunto in "$@"; do
  partes=$CACHE/partes/$conjunto
  rm -rf "$partes"
  mkdir -p "$partes"
  espera=()
  for i in $(seq 0 $((PROCESSOS - 1))); do
    mkdir -p "$CACHE/tmp/$i"
    # Essas variáveis fariam o javac escrever opções da máquina nos resultados.
    env -u JAVA_TOOL_OPTIONS -u _JAVA_OPTIONS java -Djava.io.tmpdir="$CACHE/tmp/$i" -Xmx400m -cp "$CP" \
      Lote "programas/$conjunto" "$partes/$i" "$i" "$PROCESSOS" > "$partes/$i.log" 2>&1 &
    espera+=($!)
  done
  for pid in "${espera[@]}"; do
    wait "$pid" || { cat "$partes"/*.log >&2; exit 1; }
  done
  # Mensagens de erro do compilador citam a pasta temporária desta máquina.
  cat "$partes"/[0-9] | sed "s#$CACHE/tmp/[0-9]*#<tmp>#g" | LC_ALL=C sort -t'"' -k1 > "resultados/$conjunto.jsonl"
  echo "$conjunto: $(wc -l < "resultados/$conjunto.jsonl") programas"
done
