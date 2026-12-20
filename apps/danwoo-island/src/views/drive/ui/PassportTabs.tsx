import { PASSPORT_PAGES, PASSPORT_PANEL_ID } from '@views/drive/config/passport';
import { usePassportBook } from '@views/drive/model/hooks/usePassportBook';
import { passportStore } from '@views/drive/model/store/passportStore';

export function PassportTabs() {
  const { page } = usePassportBook();

  return (
    <div className="tab-bar" role="tablist" aria-label="여권 쪽">
      {PASSPORT_PAGES.map(({ name, label }) => (
        <button
          key={name}
          type="button"
          id={`passport-tab-${name}`}
          className="tab"
          role="tab"
          aria-selected={name === page}
          aria-controls={PASSPORT_PANEL_ID}
          onClick={() => passportStore.selectPage(name)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
