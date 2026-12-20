'use client';

import { useHavrutaContext } from '@features/havruta';

import { LearnHavrutaEnough } from '@views/learn/ui/session/learn/LearnHavrutaEnough';
import { LearnHavrutaNeedsMore } from '@views/learn/ui/session/learn/LearnHavrutaNeedsMore';

export function LearnHavrutaNext() {
  const { verdict } = useHavrutaContext();
  const isEnough = verdict === '충분';

  if (isEnough) return <LearnHavrutaEnough />;
  return <LearnHavrutaNeedsMore />;
}
