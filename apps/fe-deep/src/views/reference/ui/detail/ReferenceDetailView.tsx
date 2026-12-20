import { Suspense } from 'react';

import type { CategoryPageProps } from '@views/reference/model/server/categoryRoute';
import { loadCategoryPage } from '@views/reference/model/server/loadCategoryPage';
import { CategoryQuestionList } from '@views/reference/ui/CategoryQuestionList';
import { QuestionAccordion } from '@views/reference/ui/QuestionAccordion';
import { CategoryHeader } from '@views/reference/ui/detail/CategoryHeader';
import { CategorySchemas } from '@views/reference/ui/detail/CategorySchemas';

export async function ReferenceDetailView({ params }: CategoryPageProps) {
  const { categorySlug } = await params;
  const { category, categories, questions, firstPage } = await loadCategoryPage(categorySlug);

  return (
    <div className="animate-fade-in">
      <CategorySchemas category={category} firstPage={firstPage} />
      <CategoryHeader category={category} categories={categories} questionCount={questions.length} />
      <Suspense fallback={<QuestionAccordion questions={firstPage} />}>
        <CategoryQuestionList categorySlug={categorySlug} questions={questions} />
      </Suspense>
    </div>
  );
}
