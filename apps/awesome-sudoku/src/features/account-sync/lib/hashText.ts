const SEED_A = 0xdeadbeef;
const SEED_B = 0x41c6ce57;
const MIX_A = 2654435761;
const MIX_B = 1597334677;
const MIX_C = 2246822507;
const MIX_D = 3266489909;
const HIGH_BITS = 2097151;
const SHIFT_HIGH = 4294967296;
const RADIX = 36;

export function hashText(text: string): string {
  let first = SEED_A;
  let second = SEED_B;
  for (let index = 0; index < text.length; index += 1) {
    const code = text.charCodeAt(index);
    first = Math.imul(first ^ code, MIX_A);
    second = Math.imul(second ^ code, MIX_B);
  }
  first = Math.imul(first ^ (first >>> 16), MIX_C) ^ Math.imul(second ^ (second >>> 13), MIX_D);
  second = Math.imul(second ^ (second >>> 16), MIX_C) ^ Math.imul(first ^ (first >>> 13), MIX_D);
  return (SHIFT_HIGH * (HIGH_BITS & second) + (first >>> 0)).toString(RADIX);
}
