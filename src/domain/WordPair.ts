/** Two related words: most players get `correct`, the imposter gets `incorrect`. */
export interface WordPair {
  readonly correct: string;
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

export function swapWords(pair: WordPair): WordPair {
  return { correct: pair.incorrect, incorrect: pair.correct };
}

/** The same for both orders of the two words. */
export function pairKey(pair: WordPair): string {
  return [pair.correct.toLowerCase(), pair.incorrect.toLowerCase()].sort().join('|');
}
