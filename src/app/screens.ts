import { DiscussVoteScreen } from '../screens/DiscussVoteScreen';
import { ManageWordBankScreen } from '../screens/ManageWordBankScreen';
import { PlayerSelectorScreen } from '../screens/PlayerSelectorScreen';
import { ResultScreen } from '../screens/ResultScreen';
import type { Screen } from '../screens/Screen';
import { WelcomeScreen } from '../screens/WelcomeScreen';
import { WordRevealScreen } from '../screens/WordRevealScreen';
import { WordSelectorScreen } from '../screens/WordSelectorScreen';
import type { AppContext, ScreenName } from './context';

export const SCREENS: Record<ScreenName, new (app: AppContext) => Screen> = {
  welcome: WelcomeScreen,
  playerSelector: PlayerSelectorScreen,
  manageWordBank: ManageWordBankScreen,
  wordSelector: WordSelectorScreen,
  wordReveal: WordRevealScreen,
  discussVote: DiscussVoteScreen,
  result: ResultScreen,
};
