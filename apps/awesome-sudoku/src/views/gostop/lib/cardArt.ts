import {
  HWATU_ART,
  MONTH_TAG_CORNER,
  MONTH_TAG_CORNER_DEFAULT,
  OWN_ART_IDS,
  RIBBON_TAG_PLACE,
  SHARED_ART,
} from '@views/gostop/config/cardArt';
import { CARD_KIND, CARDS_PER_MONTH, FULL_DECK_IDS, GUKJIN_ID, GUKJIN_PI_ID } from '@views/gostop/config/cards';
import { HWATU_IMAGE, PI_TAG_PREFIX, RIBBON_TAG_LOOK } from '@views/gostop/config/cardStyle';
import { cardOf, isBonus, monthOf } from '@views/gostop/lib/cards';
import type { MarkCorner } from '@views/gostop/model/types/view';

export interface CardArt {
  src: string;
  isMirrored: boolean;
}

export interface PiTag {
  text: string;
  isShownMini: boolean;
}

export interface RibbonTag {
  text: string;
  className: string;
}

const MIRRORED_SLOT = CARDS_PER_MONTH - 1;

const artPath = (prefix: string, index: number): string =>
  `${HWATU_ART.dir}${prefix}${String(index).padStart(HWATU_ART.digits, '0')}${HWATU_ART.extension}`;

const artIdOf = (id: number): number => (id === GUKJIN_PI_ID ? GUKJIN_ID : id);

function artSourceOf(shownId: number): string {
  const id = artIdOf(shownId);
  if (OWN_ART_IDS.has(id)) return artPath(HWATU_ART.cardPrefix, id);
  const sharedId = SHARED_ART[id];
  if (sharedId !== undefined) return artPath(HWATU_ART.cardPrefix, sharedId);
  return artPath(HWATU_ART.monthPrefix, monthOf(id));
}

function isMirroredArt(shownId: number): boolean {
  const id = artIdOf(shownId);
  const hasOwnArt = OWN_ART_IDS.has(id);
  const isLastSlot = id % CARDS_PER_MONTH === MIRRORED_SLOT;
  return !hasOwnArt && isLastSlot;
}

export const cardArtOf = (id: number): CardArt => ({ src: artSourceOf(id), isMirrored: isMirroredArt(id) });

export const HWATU_ART_SOURCES: readonly string[] = [HWATU_IMAGE.back, ...new Set(FULL_DECK_IDS.map(artSourceOf))];

export const monthTagCornerOf = (id: number): MarkCorner => MONTH_TAG_CORNER[artIdOf(id)] ?? MONTH_TAG_CORNER_DEFAULT;

export function ribbonTagOf(id: number): RibbonTag | null {
  const { ribbon } = cardOf(id);
  const look = ribbon === null ? undefined : RIBBON_TAG_LOOK[ribbon];
  const place = RIBBON_TAG_PLACE[id];
  const isUntagged = look === undefined || place === undefined;
  if (isUntagged) return null;
  return { text: look.text, className: `${look.tone} ${place}` };
}

export const monthTagOf = (id: number): string | null => (isBonus(id) ? null : String(monthOf(id)));

export function piTagOf(id: number): PiTag | null {
  const { kind, piValue } = cardOf(id);
  const isMultiPi = kind === CARD_KIND.PI && piValue > 1;
  if (!isMultiPi) return null;
  const isShownMini = id === GUKJIN_PI_ID || isBonus(id);
  return { text: `${PI_TAG_PREFIX}${piValue}`, isShownMini };
}
