import { PASSPORT_PAGE, PASSPORT_PANEL_ID, SELECTED_TAB } from '@views/drive/config/passport';
import { useFocusOnOpen } from '@views/drive/model/hooks/useFocusOnOpen';
import { usePassport } from '@views/drive/model/hooks/usePassport';
import { usePassportBook } from '@views/drive/model/hooks/usePassportBook';
import { PassportSeal } from '@views/drive/ui/PassportSeal';
import { PassportSlots } from '@views/drive/ui/PassportSlots';
import { PassportSummary } from '@views/drive/ui/PassportSummary';
import { PassportTabs } from '@views/drive/ui/PassportTabs';

export function PassportBook() {
  const { page } = usePassportBook();
  const { progress } = usePassport();
  const bookRef = useFocusOnOpen<HTMLElement>(SELECTED_TAB);
  const isCorePage = page === PASSPORT_PAGE.core;
  const isSummaryOpen = progress?.isCoreComplete ?? false;

  return (
    <section
      ref={bookRef}
      id="passport-book"
      className="passport-book panel surface"
      aria-labelledby="passport-book-title"
    >
      <h2 id="passport-book-title" className="panel-title">
        여권 수첩
      </h2>
      <PassportTabs />
      <div id={PASSPORT_PANEL_ID} className="passport-page" role="tabpanel" aria-labelledby={`passport-tab-${page}`}>
        {isCorePage && isSummaryOpen && <PassportSummary />}
        {isCorePage && <PassportSlots isCore />}
        {isCorePage && !isSummaryOpen && <PassportSummary />}
        {page === PASSPORT_PAGE.island && <PassportSlots isCore={false} />}
        {page === PASSPORT_PAGE.seal && <PassportSeal />}
      </div>
    </section>
  );
}
