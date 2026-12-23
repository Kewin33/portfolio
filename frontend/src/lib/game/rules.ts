import { Chess, type Move, type Square } from 'chess.js';

/** A page or area that a piece can carry. */
export type Place = { id: string; children: Place[]; /** Has a page of its own. */ page: boolean; locked: boolean };
export type Sign =
  /** Moving this piece leads one level down. */
  | { kind: 'go'; id: string }
  /** Opens the page of the current level. */
  | { kind: 'open'; id: string }
  /** The next signs, if there are more than fit. */
  | { kind: 'more'; page: number }
  /** One level up, or all the way. These are moves, too. */
  | { kind: 'back' }
  | { kind: 'home' }
  | { kind: 'locked'; id: string };

export type Position = {
  fen: string;
  /** Ids from the top level down to here. */
  path: string[];
  /** Which part of a long list of signs is shown. */
  page: number;
  signs: Record<string, Sign>;
  /** The last moves, for the animation. */
  white?: { from: string; to: string };
  black?: { from: string; to: string };
  won: boolean;
};

export const MAX_SIGNS = 8;
const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
/** The first level always looks the same. */
const FIRST = ['c2', 'd2', 'b1', 'e2', 'f2', 'g1', 'a2', 'h2'];
/** Which pieces get a sign first when no better place is known. */
const RANKING = 'nbqrpk';

export const legalMoves = (fen: string, from?: string): Move[] => new Chess(fen).moves({ verbose: true, ...(from && { square: from as Square }) });

/** The places below a path. */
export function placesAt(root: Place[], path: string[]): { places: Place[]; here: Place | null } {
  let places = root;
  let here: Place | null = null;
  for (const id of path) {
    here = places.find((p) => p.id === id) ?? null;
    if (!here) return { places: root, here: null };
    places = here.children;
  }
  return { places, here };
}

function wantedSigns(root: Place[], path: string[], page: number): Sign[] {
  const { places, here } = placesAt(root, path);
  const all: Sign[] = [
    ...(here?.page ? [{ kind: 'open', id: here.id } as const] : []),
    ...places.map((p): Sign => ({ kind: p.locked ? 'locked' : 'go', id: p.id })),
  ];
  const ways: Sign[] = path.length > 1 ? [{ kind: 'back' }, { kind: 'home' }] : path.length ? [{ kind: 'home' }] : [];
  if (all.length + ways.length <= MAX_SIGNS) return [...all, ...ways];
  const size = MAX_SIGNS - ways.length - 1;
  const pages = Math.ceil(all.length / size);
  return [...all.slice(page * size, (page + 1) * size), { kind: 'more', page: (page + 1) % pages }, ...ways];
}

const same = (a: Sign, b: Sign) => a.kind === b.kind && (!('id' in a) || a.id === (b as { id?: string }).id);

/** Puts every sign on a piece that can move. Signs stay where they were if possible. */
function placeSigns(fen: string, wanted: Sign[], before: Record<string, Sign>, moved?: { from: string; to: string }): Record<string, Sign> {
  const board = new Chess(fen);
  const movable = [...new Set(board.moves({ verbose: true }).map((m) => m.from as string))];
  const free = new Set(movable);
  const result: Record<string, Sign> = {};
  const put = (square: string, sign: Sign) => {
    result[square] = sign;
    free.delete(square);
  };
  const open = wanted.filter((sign) => {
    const old = Object.keys(before).find((square) => same(before[square], sign));
    const now = old === moved?.from ? moved?.to : old;
    if (!now || !free.has(now)) return true;
    put(now, sign);
    return false;
  });
  const isStart = fen === START;
  const rank = (square: string) => {
    if (isStart && FIRST.includes(square)) return FIRST.indexOf(square) - 100;
    // The piece that has just moved is where the visitor is looking.
    if (square === moved?.to) return -50;
    // From the middle outwards.
    return RANKING.indexOf(board.get(square as Square)!.type) * 10 + Math.abs('abcdefgh'.indexOf(square[0]) - 3.5);
  };
  const places = [...free].sort((a, b) => rank(a) - rank(b));
  open.forEach((sign, i) => places[i] && put(places[i], sign));
  return result;
}

export const startPosition = (root: Place[]): Position => ({ fen: START, path: [], page: 0, signs: placeSigns(START, wantedSigns(root, [], 0), {}), won: false });

/** The move a piece makes by itself after a click: forward and towards the middle, never a mate by accident. */
export function autoMove(fen: string, from: string): Move | undefined {
  const value = (m: Move) => {
    const file = Math.abs('abcdefgh'.indexOf(m.to[0]) - 3.5);
    const rank = Number(m.to[1]);
    return (rank - Number(m.from[1])) * 1.5 - file - Math.abs(rank - 4) * 1.2 - (m.captured ? 0.5 : 0) - (m.san.endsWith('#') ? 50 : 0);
  };
  return legalMoves(fen, from).sort((a, b) => value(b) - value(a))[0];
}

/** Black moves at random but never captures and never gives check. Null: Black has no such move. */
export function blackReply(fen: string, random: () => number = Math.random): { fen: string; move: Move | null } {
  const board = new Chess(fen);
  const harmless = board.moves({ verbose: true }).filter((m) => !m.captured && !new Chess(m.after).inCheck());
  if (harmless.length === 0) {
    // Black sits this one out.
    const parts = fen.split(' ');
    return { fen: [parts[0], 'w', parts[2], '-', parts[4], String(Number(parts[5]) + 1)].join(' '), move: null };
  }
  const move = harmless[Math.floor(random() * harmless.length)];
  return { fen: move.after, move };
}

/** White moves, Black answers, and the signs of the new level appear. Null if the move is not allowed. */
export function play(root: Place[], position: Position, from: string, to: string, random?: () => number): Position | null {
  if (position.won) return null;
  const move = legalMoves(position.fen, from).find((m) => m.to === to && (!m.promotion || m.promotion === 'q'));
  if (!move) return null;
  const sign = position.signs[from];
  const path = sign?.kind === 'go' ? [...position.path, sign.id] : sign?.kind === 'back' ? position.path.slice(0, -1) : sign?.kind === 'home' ? [] : position.path;
  const page = sign?.kind === 'more' ? sign.page : path === position.path ? position.page : 0;
  const white = { from, to };
  const checked = new Chess(move.after);
  const reply = blackReply(move.after, random);
  // Mate, or a check that Black could only answer by capturing.
  if (checked.isCheckmate() || (checked.inCheck() && !reply.move)) return { fen: move.after, path, page, signs: {}, white, won: true };
  const kept = path === position.path && page === position.page ? position.signs : {};
  return {
    fen: reply.fen, path, page, white, won: false,
    black: reply.move ? { from: reply.move.from, to: reply.move.to } : undefined,
    signs: placeSigns(reply.fen, wantedSigns(root, path, page), kept, white),
  };
}

/** After a change of the pages or of the role, the signs of a saved position are set again. */
export const refreshSigns = (root: Place[], p: Position): Position => {
  const path = placesAt(root, p.path).here || p.path.length === 0 ? p.path : [];
  return p.won ? p : { ...p, path, signs: placeSigns(p.fen, wantedSigns(root, path, p.page), p.signs) };
};
