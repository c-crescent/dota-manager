import type { ScreenCtx } from '../app';
import { bracketScreen } from './bracket';
import { homeScreen } from './home';
import { matchScreen } from './match';
import { rosterScreen } from './roster';
import { scheduleScreen } from './schedule';

export type ScreenId = 'home' | 'roster' | 'schedule' | 'match' | 'bracket';

export const SCREENS: Record<ScreenId, (ctx: ScreenCtx) => HTMLElement> = {
  home: homeScreen,
  roster: rosterScreen,
  schedule: scheduleScreen,
  match: matchScreen,
  bracket: bracketScreen,
};
