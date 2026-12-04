'use client';

import { AccountDataDelete } from '@views/account/ui/AccountDataDelete';
import { AccountDelete } from '@views/account/ui/AccountDelete';
import { AccountNotice } from '@views/account/ui/AccountNotice';
import { AccountPrivacyLink } from '@views/account/ui/AccountPrivacyLink';
import { AccountSignedIn } from '@views/account/ui/AccountSignedIn';
import { AccountSignedOut } from '@views/account/ui/AccountSignedOut';
import { AccountUnavailable } from '@views/account/ui/AccountUnavailable';

export function AccountPage() {
  return (
    <main className="mx-auto flex w-full max-w-[560px] flex-col gap-4 px-5 py-8">
      <h1 className="text-2xl font-bold text-text-primary">내 계정</h1>
      <AccountNotice />
      <AccountUnavailable />
      <AccountSignedOut />
      <AccountSignedIn />
      <AccountDataDelete />
      <AccountDelete />
      <AccountPrivacyLink />
    </main>
  );
}
