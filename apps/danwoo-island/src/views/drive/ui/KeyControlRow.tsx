import { Fragment } from 'react';

import type { KeyControl } from '@views/drive/config/controls';

interface KeyControlRowProps {
  control: KeyControl;
}

export function KeyControlRow({ control }: KeyControlRowProps) {
  return (
    <div className="key-row">
      <span className="key-combo">
        {control.keys.map((key, index) => (
          <Fragment key={key}>
            {index > 0 && control.joiner}
            <kbd className="keycap">{key}</kbd>
          </Fragment>
        ))}
      </span>
      <span>{control.action}</span>
    </div>
  );
}
