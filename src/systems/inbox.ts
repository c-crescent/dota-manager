import { newId } from '../state/ids';
import type { GameState, MessageKind } from '../state/types';

export function postMessage(state: GameState, kind: MessageKind, title: string, body: string): void {
  state.inbox.push({ id: newId(state, 'm'), day: state.day, kind, title, body });
}
