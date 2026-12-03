import { questionGuideHref, type GuideEntry } from '@entities/question';
import Link from 'next/link';

interface GuideRelatedLinksProps {
  related: GuideEntry[];
}

export function GuideRelatedLinks({ related }: GuideRelatedLinksProps) {
  const isEmpty = related.length === 0;
  if (isEmpty) return null;

  return (
    <section aria-labelledby="guide-related-title" className="space-y-3 border-t pt-6">
      <h2 id="guide-related-title" className="text-lg font-semibold">
        함께 보면 좋은 가이드
      </h2>
      <ul className="space-y-2">
        {related.map(({ guide }) => (
          <li key={guide.slug}>
            <Link href={questionGuideHref(guide.slug)} className="text-sm text-primary underline underline-offset-4">
              {guide.title}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
