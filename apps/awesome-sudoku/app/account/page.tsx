import type { Metadata } from 'next';
import { Suspense } from 'react';

import { AccountPage } from '@views/account';

export const metadata: Metadata = {
  title: '내 계정',
  description: '카카오 계정 로그인, 로그아웃, 계정 삭제를 관리하세요.',
  robots: { index: false, follow: true },
};

export default function Page() {
  return (
    <Suspense>
      <AccountPage />
    </Suspense>
  );
}
