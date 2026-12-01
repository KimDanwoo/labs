'use client';

import { PageContainer } from '@shared/ui/PageContainer';
import { PageTitle } from '@shared/ui/PageTitle';

import { AccountDataDelete } from '@views/account/ui/AccountDataDelete';
import { AccountDelete } from '@views/account/ui/AccountDelete';
import { AccountNotice } from '@views/account/ui/AccountNotice';
import { AccountSignedIn } from '@views/account/ui/AccountSignedIn';
import { AccountSignedOut } from '@views/account/ui/AccountSignedOut';
import { AccountUnavailable } from '@views/account/ui/AccountUnavailable';

export function AccountPage() {
  return (
    <PageContainer width="narrow" className="space-y-6">
      <PageTitle>내 계정</PageTitle>
      <AccountNotice />
      <AccountUnavailable />
      <AccountSignedOut />
      <AccountSignedIn />
      <AccountDataDelete />
      <AccountDelete />
    </PageContainer>
  );
}
