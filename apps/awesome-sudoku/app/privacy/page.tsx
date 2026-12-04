import type { Metadata } from 'next';

import { PrivacyPage } from '@views/privacy';

export const metadata: Metadata = {
  title: '개인정보 처리방침',
  description: '미니게임이 수집하는 개인정보와 보관·삭제 방법을 안내해요.',
};

export default function Page() {
  return <PrivacyPage />;
}
