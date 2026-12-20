import { isRecord } from '@views/drive/lib/engine/game/utilities/json';

export const BOTTLE_STORAGE_KEY = 'danwoo-island-bottles';
const BOTTLE_STORAGE_VERSION = 1;
const MAX_FOUND = 64;
const MAX_URL_LENGTH = 512;

interface CaptionedProject {
  readonly title: string;
  readonly attributes: { readonly role: string };
}

const isStoredUrl = (value: unknown): value is string =>
  typeof value === 'string' && value.length > 0 && value.length <= MAX_URL_LENGTH;

export function parseFoundBottles(data: unknown): string[] {
  if (!isRecord(data)) return [];
  const { version, urls } = data;
  const isCurrent = version === BOTTLE_STORAGE_VERSION && Array.isArray(urls);
  if (!isCurrent) return [];
  return [...new Set(urls.filter(isStoredUrl))].slice(0, MAX_FOUND);
}

export function serializeFoundBottles(urls: Iterable<string>): string {
  return JSON.stringify({ version: BOTTLE_STORAGE_VERSION, urls: [...new Set(urls)] });
}

export function bottleCaption(project: CaptionedProject | null, index: number, count: number): string {
  if (!project) return '';
  return `유리병 ${index + 1} / ${count} · ${project.title} · ${project.attributes.role}`;
}
