import { useSyncExternalStore } from 'react';
import { play, refreshSigns, startPosition, type Place, type Position } from './rules';

type Game = { positions: Position[]; index: number };

const KEY = 'home-game';
const EMPTY: Game = { positions: [], index: 0 };
let game: Game = EMPTY;
let root: Place[] = [];
const listeners = new Set<() => void>();

function set(next: Game) {
  game = next;
  sessionStorage.setItem(KEY, JSON.stringify(game));
  listeners.forEach((l) => l());
}

/** Starts the game or continues the one of this tab. Called again when the pages change. */
export function openGame(places: Place[]) {
  root = places;
  let saved = game;
  if (!saved.positions.length) {
    try {
      saved = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') ?? EMPTY;
    } catch {
      saved = EMPTY;
    }
  }
  set(saved.positions.length ? { ...saved, positions: saved.positions.map((p) => refreshSigns(root, p)) } : { positions: [startPosition(root)], index: 0 });
}

/** Returns whether the move was allowed. */
export function move(from: string, to: string): boolean {
  const next = play(root, game.positions[game.index], from, to);
  if (!next) return false;
  set({ positions: [...game.positions.slice(0, game.index + 1), next], index: game.index + 1 });
  return true;
}

export const goTo = (index: number) => set({ ...game, index: Math.max(0, Math.min(index, game.positions.length - 1)) });
export const restart = () => set({ positions: [startPosition(root)], index: 0 });

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};
export const useGame = () => useSyncExternalStore(subscribe, () => game, () => EMPTY);
