export interface WordPair {
  /** The word most players receive. */
  readonly correct: string;
  /** The imposter's word. */
  readonly incorrect: string;
}

export function isValidPair(value: unknown): value is WordPair {
  if (!value || typeof value !== 'object') return false;
  const { correct, incorrect } = value as Record<keyof WordPair, unknown>;
  if (typeof correct !== 'string' || typeof incorrect !== 'string') return false;
  const first = correct.trim().toLowerCase();
  const second = incorrect.trim().toLowerCase();
  return first !== '' && second !== '' && first !== second;
}

export function cleanPair(pair: WordPair): WordPair {
  return { correct: pair.correct.trim(), incorrect: pair.incorrect.trim() };
}

export function pairKey(pair: WordPair): string {
  return `${pair.correct}|${pair.incorrect}`.toLowerCase();
}
