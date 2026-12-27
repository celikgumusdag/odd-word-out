export const PLAYERS = { min: 3, max: 20, default: 4 } as const;
export const MAX_NAME_LENGTH = 12;

/** For voting for the imposter: alone, or when every other player did too. */
export const POINTS = { correctVote: 1, everyoneCorrect: 5 } as const;

/** How many of the latest word pairs are kept from coming up again. */
export const RECENT_PAIRS_LIMIT = 10;

/** Freshly shown buttons stay locked this long, so a double tap can't skip a secret. */
export const TAP_LOCK_MS = 600;

export const HOLD_TO_CANCEL_MS = 5000;
export const CONFIRM_WINDOW_MS = 2500;
export const SWIPE = { startPx: 10, triggerPx: 90 } as const;
export const DEFAULT_DISCUSSION_SECONDS = 180;
export const URGENT_SECONDS = 10;
