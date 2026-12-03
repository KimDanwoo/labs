import { QUESTION_GUIDES, questionGuideHref } from '@entities/question';
import Link from 'next/link';

export function QuestionGuideLinks() {
  return (
    <section aria-labelledby="question-guides-title" className="mt-10 border-t pt-6">
      <h2 id="question-guides-title" className="mb-4 text-lg font-semibold">
        핵심 개념 가이드
      </h2>
      <ul className="grid gap-3 sm:grid-cols-2">
        {QUESTION_GUIDES.map(({ slug, title }) => (
          <li key={slug}>
            <Link href={questionGuideHref(slug)} className="text-sm text-primary underline underline-offset-4">
              {title}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
