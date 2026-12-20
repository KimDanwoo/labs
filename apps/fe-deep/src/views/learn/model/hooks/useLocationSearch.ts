'use client';

import { useCallback, useSyncExternalStore } from 'react';

interface LocationSearch {
  search: string;
  pushSearch: (search: string) => void;
  replaceSearch: (search: string) => void;
}

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener('popstate', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('popstate', listener);
  };
}

function readSearch(): string {
  return window.location.search;
}

function readServerSearch(): string {
  return '';
}

function writeSearch(write: History['pushState'], search: string) {
  write.call(window.history, null, '', `${window.location.pathname}${search}`);
  listeners.forEach((listener) => listener());
}

export function useLocationSearch(): LocationSearch {
  const search = useSyncExternalStore(subscribe, readSearch, readServerSearch);
  const pushSearch = useCallback((next: string) => writeSearch(window.history.pushState, next), []);
  const replaceSearch = useCallback((next: string) => writeSearch(window.history.replaceState, next), []);
  return { search, pushSearch, replaceSearch };
}
