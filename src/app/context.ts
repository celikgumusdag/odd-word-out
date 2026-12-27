import type { GameState } from '../domain/GameState';
import type { InstallPrompt } from '../services/InstallPrompt';

export type ScreenName =
  | 'welcome'
  | 'playerSelector'
  | 'manageWordBank'
  | 'wordSelector'
  | 'wordReveal'
  | 'discussVote'
  | 'vote'
  | 'tie'
  | 'reveal'
  | 'result';

/** What a screen may use from the rest of the app. */
export interface AppContext {
  readonly version: string;
  readonly state: GameState;
  readonly installPrompt: InstallPrompt;
  navigate(screen: ScreenName): void;
}
