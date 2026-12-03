import { questionGuideHref, type GuideCategoryGroup } from '@entities/question';
import Link from 'next/link';

interface GuideCategoryLinksProps {
  group: GuideCategoryGroup;
}

export function GuideCategoryLinks({ group }: GuideCategoryLinksProps) {
  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-muted-foreground">{group.category.title}</h3>
      <ul className="grid gap-2 sm:grid-cols-2">
        {group.guides.map(({ guide }) => (
          <li key={guide.slug}>
            <Link href={questionGuideHref(guide.slug)} className="text-sm text-primary underline underline-offset-4">
              {guide.title}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
