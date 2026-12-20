import type { LogbookPage } from '@views/drive/config/logbook';
import { LineIcon } from '@views/drive/ui/LineIcon';

interface LogbookPageBodyProps {
  page: LogbookPage;
}

export function LogbookPageBody({ page }: LogbookPageBodyProps) {
  if (page.kind === 'profile') {
    return page.paragraphs.map((paragraph) => (
      <p key={paragraph} className="logbook-line">
        {paragraph}
      </p>
    ));
  }
  if (page.kind === 'chapters') {
    return (
      <ol className="logbook-chapters">
        {page.chapters.map(({ label, text }) => (
          <li key={label} className="logbook-line logbook-chapter">
            <span className="logbook-chapter-label">{label}</span>
            {text}
          </li>
        ))}
      </ol>
    );
  }
  return (
    <>
      <p className="logbook-line">{page.note}</p>
      <a className="btn btn-primary logbook-resume" href={page.link.url} target="_blank" rel="noopener noreferrer">
        {page.link.label}
        <LineIcon name="external" />
      </a>
    </>
  );
}
