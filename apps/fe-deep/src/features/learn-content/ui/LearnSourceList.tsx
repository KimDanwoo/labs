import { ExternalLink } from 'lucide-react';

import { LearnSection } from '@features/learn-content/ui/LearnSection';

interface LearnSourceListProps {
  sources: string[];
}

export function LearnSourceList({ sources }: LearnSourceListProps) {
  return (
    <LearnSection title="출처">
      <ul className="flex flex-wrap gap-x-4 gap-y-1">
        {sources.map((source) => (
          <li key={source}>
            <a
              href={source}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-primary underline-offset-4 hover:underline"
            >
              {new URL(source).hostname}
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </LearnSection>
  );
}
