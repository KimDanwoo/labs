'use client';

import { stampCount } from '@views/drive/lib/passport/passportText';
import { usePassport } from '@views/drive/model/hooks/usePassport';
import { usePassportBook } from '@views/drive/model/hooks/usePassportBook';
import { passportStore } from '@views/drive/model/store/passportStore';
import { PassportBook } from '@views/drive/ui/PassportBook';

export function MapPassport() {
  const { progress } = usePassport();
  const { isOpen } = usePassportBook();

  return (
    <>
      <button
        type="button"
        className="js-main-focus map-passport-toggle btn btn-float"
        aria-expanded={isOpen}
        aria-controls="passport-book"
        onClick={passportStore.toggleBook}
      >
        {isOpen ? '지도로' : '여권 수첩'}
        {progress && <span className="chip">도장 {stampCount(progress)}</span>}
      </button>
      {isOpen && <PassportBook />}
    </>
  );
}
