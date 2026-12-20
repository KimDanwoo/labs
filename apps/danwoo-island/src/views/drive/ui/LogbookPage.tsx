import { LOGBOOK_DATE_SLOTS, type LogbookPage as Page } from '@views/drive/config/logbook';
import { LogbookPageBody } from '@views/drive/ui/LogbookPageBody';

interface LogbookPageProps {
  page: Page;
  folio: number;
}

export function LogbookPage({ page, folio }: LogbookPageProps) {
  return (
    <article className="logbook-page" aria-live="polite">
      <header className="logbook-page-header">
        <span className="logbook-folio">No. {String(folio).padStart(2, '0')}</span>
        <span className="logbook-date" aria-hidden="true">
          {LOGBOOK_DATE_SLOTS.map((slot) => (
            <span key={slot} className="logbook-date-slot">
              {slot}
            </span>
          ))}
        </span>
      </header>
      <h3 className="logbook-heading">{page.heading}</h3>
      <LogbookPageBody page={page} />
    </article>
  );
}
