export const guardUntil = (now: number, ms: number): number => now + ms;

export const isGuarded = (now: number, until: number): boolean => now < until;
