import type { ScreenCtx } from '../app';
import { card } from '../components';

export type ScreenId = 'home' | 'roster' | 'schedule' | 'match' | 'bracket';

const placeholder = (title: string) => () => card(title, 'Coming in M7.');

export const SCREENS: Record<ScreenId, (ctx: ScreenCtx) => HTMLElement> = {
  home: placeholder('Home / Inbox'),
  roster: placeholder('Roster'),
  schedule: placeholder('Schedule'),
  match: placeholder('Match'),
  bracket: placeholder('Bracket'),
};
