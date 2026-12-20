export interface LabUser {
  id: string;
  nickname: string;
}

export type LabAuthState =
  { status: 'unavailable' } | { status: 'loading' } | { status: 'signed-out' } | { status: 'signed-in'; user: LabUser };

export const LAB_AUTH_QUERY_KEY = ['lab-auth', 'user'] as const;

interface LabAuthSource {
  isAvailable: boolean;
  isPending: boolean;
  isError: boolean;
  user: LabUser | null | undefined;
}

export function toLabAuthState({ isAvailable, isPending, isError, user }: LabAuthSource): LabAuthState {
  const isUnusable = !isAvailable || isError;
  if (isUnusable) return { status: 'unavailable' };
  if (isPending) return { status: 'loading' };
  return user ? { status: 'signed-in', user } : { status: 'signed-out' };
}
