import type { LatestPost } from '@entities/blog';
import type { Milestone, PassportProgress, Stamps } from '@views/drive/lib/engine/game/passportRules';

export const TOAST_KIND = { issued: 'issued', stamp: 'stamp', reset: 'reset', blocked: 'blocked' } as const;

export type PassportToast =
  | { readonly kind: typeof TOAST_KIND.issued | typeof TOAST_KIND.reset | typeof TOAST_KIND.blocked }
  | { readonly kind: typeof TOAST_KIND.stamp; readonly place: string; readonly milestone: Milestone };

export type ShownToast = PassportToast & { readonly id: number; readonly progress: PassportProgress | null };

export interface PassportLink {
  readonly label: string;
  readonly url: string;
}

export interface PassportProject {
  readonly title: string;
  readonly description: string;
  readonly scope: readonly string[];
  readonly url: string;
  readonly image: string;
}

export interface PassportSummary {
  readonly keywords: readonly string[];
  readonly lines: readonly string[];
  readonly projects: readonly PassportProject[];
  readonly links: readonly PassportLink[];
}

export interface PassportSnapshot {
  readonly stamps: Stamps;
  readonly progress: PassportProgress | null;
  readonly toast: ShownToast | null;
  readonly summary: PassportSummary | null;
  readonly posts: readonly LatestPost[];
  readonly renderPost: ((post: LatestPost) => HTMLElement) | null;
  readonly mapSession: number;
  readonly bookSession: number | null;
  readonly page: string | null;
}

type Listener = () => void;

export const EMPTY_PASSPORT: PassportSnapshot = {
  stamps: {},
  progress: null,
  toast: null,
  summary: null,
  posts: [],
  renderPost: null,
  mapSession: 0,
  bookSession: null,
  page: null,
};

let snapshot = EMPTY_PASSPORT;
let pickPlace: ((place: string) => void) | null = null;
let openMap: (() => void) | null = null;
const listeners = new Set<Listener>();

function publish(change: Partial<PassportSnapshot>): void {
  snapshot = { ...snapshot, ...change };
  for (const listener of listeners) listener();
}

export const passportStore = {
  getSnapshot: (): PassportSnapshot => snapshot,
  getServerSnapshot: (): PassportSnapshot => EMPTY_PASSPORT,
  subscribe(listener: Listener): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  publish,
  toast(toast: PassportToast): void {
    publish({ toast: { ...toast, id: (snapshot.toast?.id ?? 0) + 1, progress: snapshot.progress } });
  },
  toggleBook(): void {
    const isOpen = snapshot.bookSession === snapshot.mapSession;
    publish({ bookSession: isOpen ? null : snapshot.mapSession });
  },
  selectPage(page: string): void {
    publish({ page });
  },
  onPickPlace(handler: (place: string) => void): void {
    pickPlace = handler;
  },
  pickPlace(place: string): void {
    publish({ bookSession: null });
    pickPlace?.(place);
  },
  onOpenMap(handler: () => void): void {
    openMap = handler;
  },
  openBookOnNextMap(): void {
    publish({ bookSession: snapshot.mapSession + 1 });
    openMap?.();
  },
};
