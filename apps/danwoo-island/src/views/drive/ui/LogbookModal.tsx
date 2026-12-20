'use client';

import { LOGBOOK_PAGES, LOGBOOK_TITLE, LOGBOOK_TURN } from '@views/drive/config/logbook';
import { useLogbook } from '@views/drive/model/hooks/useLogbook';
import { LineIcon } from '@views/drive/ui/LineIcon';
import { LogbookPage } from '@views/drive/ui/LogbookPage';
import { PanelHeader } from '@views/drive/ui/PanelHeader';

export function LogbookModal() {
  const { index, isFirst, isLast, turn, handleKeyDown } = useLogbook();
  const page = LOGBOOK_PAGES[index];
  const folio = index + 1;

  return (
    <div className="js-modal modal logbook" data-name="logbook">
      <div
        className="js-main-focus panel surface logbook-panel"
        role="dialog"
        aria-modal="true"
        aria-label={LOGBOOK_TITLE}
        tabIndex={-1}
        onKeyDown={handleKeyDown}
      >
        <PanelHeader title={LOGBOOK_TITLE} />
        {page && <LogbookPage page={page} folio={folio} />}
        <nav className="logbook-turns" aria-label="쪽 넘기기">
          <button
            type="button"
            className="btn logbook-turn is-previous"
            aria-disabled={isFirst}
            onClick={() => turn(-1)}
          >
            <LineIcon name="chevronDown" />
            {LOGBOOK_TURN.previous}
          </button>
          <span className="logbook-count label">
            {folio} / {LOGBOOK_PAGES.length}
          </span>
          <button type="button" className="btn logbook-turn is-next" aria-disabled={isLast} onClick={() => turn(1)}>
            {LOGBOOK_TURN.next}
            <LineIcon name="chevronDown" />
          </button>
        </nav>
      </div>
    </div>
  );
}
