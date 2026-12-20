import type { Metadata } from 'next';
import { Suspense } from 'react';

import { CustomSetPage } from '@views/custom-set';

export const metadata: Metadata = {
  title: '커스텀 학습 세트',
  description: '공부할 질문만 골라 세트로 저장하고, 그 질문만 이어서 학습하세요.',
  alternates: { canonical: null },
  openGraph: null,
  twitter: null,
  robots: { index: false },
};

export default function Page() {
  return (
    <Suspense>
      <CustomSetPage />
    </Suspense>
  );
}
