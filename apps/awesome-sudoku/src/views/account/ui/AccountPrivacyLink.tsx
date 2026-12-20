import Link from 'next/link';

import { PRIVACY_PATH } from '@shared/config/privacy';

export function AccountPrivacyLink() {
  return (
    <Link href={PRIVACY_PATH} className="self-start text-sm text-text-tertiary underline underline-offset-2">
      개인정보 처리방침
    </Link>
  );
}
