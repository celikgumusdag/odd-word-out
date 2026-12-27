import { DiscussVoteScreen } from '../screens/DiscussVoteScreen';
import { ManageWordBankScreen } from '../screens/ManageWordBankScreen';
import { PlayerSelectorScreen } from '../screens/PlayerSelectorScreen';
import { ResultScreen } from '../screens/ResultScreen';
import { RevealScreen } from '../screens/RevealScreen';
import type { Screen } from '../screens/Screen';
import { TieScreen } from '../screens/TieScreen';
import { VoteScreen } from '../screens/VoteScreen';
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
  vote: VoteScreen,
  tie: TieScreen,
  reveal: RevealScreen,
  result: ResultScreen,
};
