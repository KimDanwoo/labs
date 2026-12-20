import { PASSPORT_PAGE, PASSPORT_PAGES, type PassportPage } from '@views/drive/config/passport';
import { usePassport } from '@views/drive/model/hooks/usePassport';

interface PassportBookView {
  readonly isOpen: boolean;
  readonly page: PassportPage;
}

export function usePassportBook(): PassportBookView {
  const { bookSession, mapSession, page } = usePassport();
  const current = PASSPORT_PAGES.find(({ name }) => name === page)?.name ?? PASSPORT_PAGE.core;
  return { isOpen: bookSession === mapSession, page: current };
}
