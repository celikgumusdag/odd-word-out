/** Returns a whole number from 0 up to, but not including, `length`. */
export type RandomIndex = (length: number) => number;

export const cryptoRandomIndex: RandomIndex = (length) =>
  (crypto.getRandomValues(new Uint32Array(1))[0] ?? 0) % length;
