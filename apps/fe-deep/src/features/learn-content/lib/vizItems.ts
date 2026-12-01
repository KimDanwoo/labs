import type { VizItem } from '@entities/question';

export function toVizItems(texts: readonly string[]): VizItem[] {
  return texts.map((text) => ({ text, mark: null }));
}
