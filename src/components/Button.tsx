import type { ButtonHTMLAttributes } from "react";

const STYLES = {
  primary: "bg-cobalt text-white hover:bg-night disabled:bg-line disabled:text-soft",
  secondary: "bg-white text-cobalt ring-2 ring-cobalt ring-inset hover:bg-sky disabled:text-muted disabled:ring-line",
};

/** Aparência dos botões, para usar também em links. */
export function buttonClass(variant: keyof typeof STYLES = "primary") {
  return `inline-flex min-h-12 items-center justify-center gap-3 px-5 py-2.5 text-lg leading-tight font-bold transition-colors disabled:cursor-not-allowed ${STYLES[variant]}`;
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof STYLES;
}

export default function Button({ variant, type = "button", className = "", ...props }: ButtonProps) {
  return <button type={type} className={`${buttonClass(variant)} ${className}`} {...props} />;
}
