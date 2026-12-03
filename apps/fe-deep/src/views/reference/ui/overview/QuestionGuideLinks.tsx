import { groupGuidesByCategory, listQuestionGuides } from '@entities/question';
import { loadQuestionContent } from '@entities/question/index.server';

import { GuideCategoryLinks } from '@views/reference/ui/overview/GuideCategoryLinks';

export async function QuestionGuideLinks() {
  const groups = groupGuidesByCategory(listQuestionGuides(await loadQuestionContent()));
  const isEmpty = groups.length === 0;
  if (isEmpty) return null;

  return (
    <section aria-labelledby="question-guides-title" className="mt-10 space-y-6 border-t pt-6">
      <h2 id="question-guides-title" className="text-lg font-semibold">
        핵심 개념 가이드
      </h2>
      {groups.map((group) => (
        <GuideCategoryLinks key={group.category.id} group={group} />
      ))}
    </section>
  );
}
