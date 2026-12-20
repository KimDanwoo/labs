import type { ReactNode } from 'react';

import { loadQuestionContent } from '@entities/question/index.server';
import { PageContainer } from '@shared/ui/PageContainer';

import { CategorySidebar } from '@views/reference/ui/CategorySidebar';
import { ReferenceDetailLayout } from '@views/reference/ui/detail/ReferenceDetailLayout';

interface ReferenceCategoryLayoutProps {
  children: ReactNode;
}

export async function ReferenceCategoryLayout({ children }: ReferenceCategoryLayoutProps) {
  const { categories } = await loadQuestionContent();

  return (
    <PageContainer width="wide">
      <ReferenceDetailLayout sidebar={<CategorySidebar categories={categories} />}>{children}</ReferenceDetailLayout>
    </PageContainer>
  );
}
