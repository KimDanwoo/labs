'use client';

import { PASSPORT_MARK } from '@views/drive/config/stampMarks';
import { useFinaleOpening } from '@views/drive/model/hooks/useFinaleOpening';
import { useStampToast } from '@views/drive/model/hooks/useStampToast';
import { StampMark } from '@views/drive/ui/StampMark';

export function StampToast() {
  const toast = useStampToast();
  useFinaleOpening();

  return (
    <div className="stamp-toast-region" role="status" aria-live="polite">
      {toast && (
        <div key={toast.id} className={`stamp-toast surface is-${toast.kind}`}>
          <span className="stamp-toast-mark well">
            <StampMark name={toast.place?.respawnName ?? PASSPORT_MARK} isCore={toast.place?.isCore} isStamped />
          </span>
          <p className="notice-text">
            <span className="label">{toast.copy.label}</span>
            <strong className="subhead">{toast.copy.title}</strong>
            {toast.copy.detail && <span className="label">{toast.copy.detail}</span>}
          </p>
        </div>
      )}
    </div>
  );
}
