/**
 * Valor do tipo `real` em tempo de execução. Valores `inteiro` são números
 * comuns do JavaScript; a classe existe para que 13.0 e 13 não se confundam.
 */
export class Real {
  readonly value: number;
  constructor(value: number) {
    this.value = value;
  }

  /** Mesmo formato do Portugol Studio, que usa o Double.toString do Java. */
  toString(): string {
    const v = this.value;
    if (!Number.isFinite(v)) return String(v); // NaN, Infinity, -Infinity
    if (v === 0) return Object.is(v, -0) ? "-0.0" : "0.0";

    const abs = Math.abs(v);
    if (abs >= 1e-3 && abs < 1e7) return comCasaDecimal(String(v));

    const [mantissa, expoente] = v.toExponential().split("e");
    return `${comCasaDecimal(mantissa)}E${Number(expoente)}`;
  }
}

function comCasaDecimal(digitos: string): string {
  return digitos.includes(".") ? digitos : `${digitos}.0`;
}
