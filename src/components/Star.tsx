/** Estrela de oito pontas, comum na azulejaria. Com `label`, o texto vai no meio. */
export default function Star({ filled, label, className = "" }: { filled: boolean; label?: string; className?: string }) {
  return (
    <svg viewBox="0 0 60 60" aria-hidden className={`block shrink-0 ${className}`}>
      <g fill={filled ? "#f0b429" : "#d3dce9"}>
        <rect x="10" y="10" width="40" height="40" />
        <rect x="10" y="10" width="40" height="40" transform="rotate(45 30 30)" />
      </g>
      {label && (
        <text
          x="30"
          y="30"
          dy="0.36em"
          textAnchor="middle"
          fontSize={label.length > 3 ? 15 : label.length > 2 ? 18 : 22}
          fontWeight="800"
          fill={filled ? "#10245e" : "#566488"}
        >
          {label}
        </text>
      )}
    </svg>
  );
}
