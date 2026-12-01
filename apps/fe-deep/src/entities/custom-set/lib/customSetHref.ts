import {
  CUSTOM_SET_EDITOR_PATH,
  CUSTOM_SET_QUERY_PARAM,
  LEARN_PATH,
} from '@entities/custom-set/model/constants/constants';

function withSet(path: string, setId: string): string {
  return `${path}?${new URLSearchParams({ [CUSTOM_SET_QUERY_PARAM]: setId }).toString()}`;
}

export function customSetLearnHref(setId: string): string {
  return withSet(LEARN_PATH, setId);
}

export function customSetEditHref(setId: string): string {
  return withSet(CUSTOM_SET_EDITOR_PATH, setId);
}
