export const PLAYERS = { min: 3, max: 20, default: 4 } as const;
export const MAX_NAME_LENGTH = 12;

/**
 * For voting for the imposter, alone or when every other player did too, and for the
 * imposter when the table chooses someone else.
 */
export const POINTS = { correctVote: 1, everyoneCorrect: 5, escaped: 3 } as const;

/** How many of the built-in pairs are in the word bank at a time. */
export const BANK_SIZE = 50;

/**
 * How many of the latest word pairs are kept from coming up again. In a small bank it is
 * a share of the pairs instead, so the order never becomes predictable.
 */
export const RECENT_PAIRS = { limit: 150, share: 0.75 } as const;

/** Freshly shown buttons stay locked this long, so a double tap can't skip a secret. */
export const TAP_LOCK_MS = 600;

/** How long the accused is shown before all the cards turn over. */
export const REVEAL_DELAY_MS = 2500;

export const HOLD_TO_CANCEL_MS = 5000;
export const CONFIRM_WINDOW_MS = 2500;
export const SWIPE = { startPx: 10, triggerPx: 90 } as const;
export const DEFAULT_DISCUSSION_SECONDS = 180;
export const URGENT_SECONDS = 10;
