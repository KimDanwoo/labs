import { Suspense } from 'react';

import { pageMetadata } from '@shared/config/seo';
import { LearnPage } from '@views/learn';

export const metadata = pageMetadata(
  '/learn',
  '프론트엔드 면접 질문 인출 학습',
  '카테고리를 골라 프론트엔드 질문에 먼저 답하고 모범 답변과 비교하세요. 헷갈린 개념을 다시 확인하며 복습할 수 있어요.',
);

export default function Page() {
  return (
    <Suspense>
      <LearnPage />
    </Suspense>
  );
}
