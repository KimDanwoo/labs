'use client';

import { havrutaAnnouncement } from '@features/havruta/lib/havrutaAnnouncement';
import { useHavrutaContext } from '@features/havruta/model/hooks/useHavrutaContext';

export function HavrutaAnnouncer() {
  const havruta = useHavrutaContext();

  return (
    <p aria-live="polite" className="sr-only">
      {havrutaAnnouncement(havruta)}
    </p>
  );
}
