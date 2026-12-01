import { Suspense } from 'react';

import { LearnPage } from '@views/learn';

export default function Page() {
  return (
    <Suspense>
      <LearnPage />
    </Suspense>
  );
}
