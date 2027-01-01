/** Aparência de uma alternativa: antes de responder e depois, quando a certa e a errada aparecem. */
export function optionClass({ submitted, selected, correct }: { submitted: boolean; selected: boolean; correct: boolean }) {
  const base = "border-2 font-mono text-[0.9375rem] font-medium transition-colors disabled:cursor-default";
  if (submitted) {
    if (correct) return `${base} border-cobalt bg-cobalt text-white`;
    if (selected) return `${base} border-brick bg-brick text-white`;
    return `${base} border-transparent bg-white/60 text-muted`;
  }
  return selected
    ? `${base} border-cobalt bg-sky`
    : `${base} border-line bg-white hover:border-cobalt`;
}
