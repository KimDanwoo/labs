import { Card } from '@shared/ui/card';

import type { PrivacySectionContent } from '@views/privacy/config/document';

export function PrivacySection({ title, paragraph, items }: PrivacySectionContent) {
  return (
    <Card className="flex flex-col gap-2 text-sm leading-relaxed text-text-secondary">
      <h2 className="text-base font-semibold text-text-primary">{title}</h2>
      {paragraph && <p>{paragraph}</p>}
      {items && (
        <ul className="flex list-disc flex-col gap-1 pl-5">
          {items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )}
    </Card>
  );
}
