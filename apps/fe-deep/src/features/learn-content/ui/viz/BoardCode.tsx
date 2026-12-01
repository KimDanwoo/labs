import { cn } from '@shared/lib/cn';

interface BoardCodeProps {
  lines: string[];
  activeLine: number | null;
}

export function BoardCode({ lines, activeLine }: BoardCodeProps) {
  return (
    <pre className="overflow-x-auto rounded-md bg-muted/60 py-2 font-mono text-xs leading-6">
      <code>
        {lines.map((line, lineIndex) => (
          <span
            key={`${lineIndex}-${line}`}
            aria-current={lineIndex === activeLine ? 'true' : undefined}
            className={cn(
              'block px-3 transition-colors duration-300',
              lineIndex === activeLine && 'bg-primary-subtle shadow-[inset_3px_0_0_var(--color-primary)]',
            )}
          >
            {line || ' '}
          </span>
        ))}
      </code>
    </pre>
  );
}
