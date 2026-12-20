import { ICON_VIEWBOX, LINE_ICONS, PLACE_ICON_VIEWBOX } from '@views/drive/config/lineIcons';
import { STAMP_MARKS } from '@views/drive/config/stampMarks';

export interface IconShape {
  readonly viewBox: string;
  readonly path: string;
}

export function iconShape(name: string): IconShape | null {
  const line = LINE_ICONS[name];
  if (line) return { viewBox: ICON_VIEWBOX, path: line };
  const stamp = STAMP_MARKS[name];
  return stamp ? { viewBox: PLACE_ICON_VIEWBOX, path: stamp.glyph } : null;
}
