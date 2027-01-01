interface CodeBlockProps {
  code: string;
  className?: string;
}

export default function CodeBlock({ code, className = "" }: CodeBlockProps) {
  return (
    <pre className={`overflow-x-auto bg-night p-4 text-left font-mono text-sm leading-relaxed text-white ${className}`}>
      <code>{code}</code>
    </pre>
  );
}
