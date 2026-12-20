export const STAMP_VIEWBOX = 64;

export const STAMP_FRAME = {
  ring: 'M32 3a29 29 0 1 0 0 58a29 29 0 1 0 0-58z M32 7.5a24.5 24.5 0 1 0 0 49a24.5 24.5 0 1 0 0-49z',
  hex: 'M57.1 46.5 32 61 6.9 46.5v-29L32 3l25.1 14.5z M53.2 44.25 32 56.5 10.8 44.25v-24.5L32 7.5l21.2 12.25z',
  ticket:
    'M10 4h44a6 6 0 0 1 6 6v44a6 6 0 0 1-6 6H10a6 6 0 0 1-6-6V10a6 6 0 0 1 6-6z M12 8.5h40a3.5 3.5 0 0 1 3.5 3.5v40a3.5 3.5 0 0 1-3.5 3.5H12a3.5 3.5 0 0 1-3.5-3.5V12A3.5 3.5 0 0 1 12 8.5z',
  octagon:
    'M58.8 43.1 43.1 58.8H20.9L5.2 43.1V20.9L20.9 5.2h22.2l15.7 15.7z M32 8.5a23.5 23.5 0 1 0 0 47a23.5 23.5 0 1 0 0-47z',
} as const;

type StampFrameName = keyof typeof STAMP_FRAME;

interface StampMarkShape {
  readonly frame: StampFrameName;
  readonly glyph: string;
}

export const SEAL_MARK = 'seal';
export const PASSPORT_MARK = 'passport';

export const STAMP_MARKS: Readonly<Record<string, StampMarkShape>> = {
  projects: {
    frame: 'ring',
    glyph:
      'M28.5 15h7v4h-7z M29.5 19v5c-3 1.5-5.5 4-5.5 8v12a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V32c0-4-2.5-6.5-5.5-8v-5 M28 32h8v8h-8z M30 35h4',
  },
  career: {
    frame: 'ticket',
    glyph:
      'M22 46h20 M26 46l2.5-20h7L38 46 M26 26h12 M28.5 26v-5h7v5 M27.5 21 32 16.5l4.5 4.5 M27.4 35h9.2 M38.5 21.5l5.5-2 M38.5 25.5l5.5 2 M25.5 21.5l-5.5-2 M25.5 25.5l-5.5 2',
  },
  behindTheScene: { frame: 'hex', glyph: 'M20 20h24v17H20z M24 26h16 M24 31h10 M27 37l-2 9 M37 37l2 9' },
  lab: { frame: 'octagon', glyph: 'M28 18h8 M30 18v9l-7.5 14.5a2 2 0 0 0 2 3h15a2 2 0 0 0 2-3L34 27v-9 M26 37h12' },
  social: {
    frame: 'ring',
    glyph:
      'M20 32a4 4 0 1 0 8 0a4 4 0 1 0-8 0z M37 22a4 4 0 1 0 8 0a4 4 0 1 0-8 0z M37 42a4 4 0 1 0 8 0a4 4 0 1 0-8 0z M27.5 30l10-6 M27.5 34l10 6',
  },
  circuit: { frame: 'hex', glyph: 'M23 46V18 M23 20h20l-4 6 4 6H23' },
  beachGoal: { frame: 'ticket', glyph: 'M19 42V24h26v18 M19 30h26 M28 39a4 4 0 1 0 8 0a4 4 0 1 0-8 0z' },
  jukebox: {
    frame: 'octagon',
    glyph: 'M28 40V22l13-3v18 M20 40a4 3.5 0 1 0 8 0a4 3.5 0 1 0-8 0z M33 37a4 3.5 0 1 0 8 0a4 3.5 0 1 0-8 0z',
  },
  achievements: { frame: 'ticket', glyph: 'M20 20h24 M26 20v19 M32 20v22 M38 20v19 M20 46q3-4 6 0t6 0 6 0 6 0' },
  bonfire: {
    frame: 'octagon',
    glyph: 'M32 17c6 6 8 10 8 14a8 8 0 0 1-16 0c0-3 2-5 4-8 1 3 2 4 4 4 0-4-1-6 0-10z M22 46l20-5 M22 41l20 5',
  },
  controls: { frame: 'ticket', glyph: 'M28 20h8v8h8v8h-8v8h-8v-8h-8v-8h8z' },
  ebbIslet: {
    frame: 'ring',
    glyph: 'M28.5 43l1.5-17h4l1.5 17 M27 26h10 M29.5 26v-4h5v4 M32 22v-3 M17 47q3.75-3 7.5 0t7.5 0 7.5 0 7.5 0',
  },
  [SEAL_MARK]: {
    frame: 'ring',
    glyph: 'M32 17l4.4 9.4 10.3 1.2-7.6 7 2 10.2-9.1-5.1-9.1 5.1 2-10.2-7.6-7 10.3-1.2z',
  },
  [PASSPORT_MARK]: { frame: 'ticket', glyph: 'M22 16h20v32H22z M32 26a5 5 0 1 0 0 10a5 5 0 1 0 0-10z M27 42h10' },
};
