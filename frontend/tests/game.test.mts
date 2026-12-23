import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Chess } from 'chess.js';
import { autoMove, blackReply, legalMoves, MAX_SIGNS, play, startPosition, type Place, type Position } from '../src/lib/game/rules.ts';

const place = (id: string, children: Place[] = [], page = true, locked = false): Place => ({ id, children, page, locked });
const root = [
  place('cv'),
  place('projects', Array.from({ length: 11 }, (_, i) => place(`p${i}`))),
  place('chess', [place('analysis'), place('puzzles'), place('camp', [place('bingo'), place('survey', [], true, true)])]),
  place('about'), place('studies', [], false, true), place('hobbies', [], false, true), place('music', [], false, true), place('sports', [], false, true),
];
/** Repeatable randomness. */
const seeded = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const squareOf = (p: Position, id: string, kind = 'go') => Object.keys(p.signs).find((s) => p.signs[s].kind === kind && 'id' in p.signs[s] && (p.signs[s] as { id: string }).id === id)!;
const go = (p: Position, id: string, random = seeded(7)) => {
  const from = squareOf(p, id);
  return play(root, p, from, autoMove(p.fen, from)!.to, random)!;
};

test('eight signs at the start, all on pieces that can move', () => {
  const p = startPosition(root);
  assert.equal(Object.keys(p.signs).length, 8);
  assert.equal(squareOf(p, 'chess'), 'b1');
  assert.ok(Object.keys(p.signs).every((s) => legalMoves(p.fen, s).length));
});

test('a move leads one level down and the last level only opens', () => {
  let p = go(startPosition(root), 'chess');
  assert.deepEqual(p.path, ['chess']);
  assert.deepEqual(Object.values(p.signs).map((s) => s.kind).sort(), ['go', 'go', 'go', 'home', 'open']);
  p = go(go(p, 'camp'), 'bingo');
  assert.deepEqual(p.path, ['chess', 'camp', 'bingo']);
  assert.deepEqual(Object.values(p.signs).map((s) => s.kind).sort(), ['back', 'home', 'open']);
});

test('back and home are moves of their own', () => {
  const start = go(go(startPosition(root), 'chess'), 'camp');
  const by = (kind: string) => {
    const from = Object.keys(start.signs).find((s) => start.signs[s].kind === kind)!;
    return play(root, start, from, autoMove(start.fen, from)!.to, seeded(5))!;
  };
  assert.deepEqual(by('back').path, ['chess']);
  assert.deepEqual(by('home').path, []);
  assert.notEqual(by('home').fen, startPosition(root).fen);
  assert.equal(Object.keys(by('home').signs).length, 8);
});

test('long lists get a sign for more, and every page can be reached', () => {
  let p = go(startPosition(root), 'projects');
  const seen = new Set<string>();
  for (let i = 0; i < 5; i++) {
    assert.ok(Object.keys(p.signs).length <= MAX_SIGNS);
    Object.values(p.signs).forEach((s) => 'id' in s && seen.add(s.id));
    const more = Object.keys(p.signs).find((s) => p.signs[s].kind === 'more')!;
    p = play(root, p, more, autoMove(p.fen, more)!.to, seeded(i + 1))!;
    assert.deepEqual(p.path, ['projects']);
  }
  assert.equal(seen.size, 12);
});

test('locked signs and free pieces do not change the level, signs travel with their piece', () => {
  const start = startPosition(root);
  const p = play(root, start, 'h2', 'h4', seeded(3))!;
  assert.deepEqual(p.path, []);
  assert.deepEqual(p.signs.h4, start.signs.h2);
});

test('Black never captures and never gives check, in 25 random games', () => {
  for (let seed = 1; seed <= 25; seed++) {
    const random = seeded(seed);
    let p = startPosition(root);
    for (let i = 0; i < 40 && !p.won; i++) {
      const moves = legalMoves(p.fen).filter((m) => !m.promotion || m.promotion === 'q');
      if (!moves.length) break;
      const m = moves[Math.floor(random() * moves.length)];
      const whiteBefore = new Chess(m.after).board().flat().filter((x) => x?.color === 'w').length;
      p = play(root, p, m.from, m.to, random)!;
      if (p.won) break;
      const board = new Chess(p.fen);
      assert.equal(board.turn(), 'w');
      assert.equal(board.inCheck(), false);
      assert.equal(board.board().flat().filter((x) => x?.color === 'w').length, whiteBefore);
      const movable = new Set(board.moves({ verbose: true }).map((m) => m.from as string));
      assert.ok(Object.keys(p.signs).every((s) => movable.has(s)));
    }
  }
});

test('mate wins, and so does a check that only a capture could answer', () => {
  const at = (fen: string): Position => ({ fen, path: [], page: 0, signs: {}, won: false });
  assert.equal(play(root, at('6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1'), 'a1', 'a8')!.won, true);
  // The king could only take the unprotected queen.
  assert.equal(play(root, at('7k/8/8/8/8/8/6Q1/K6R w - - 0 1'), 'g2', 'g7')!.won, true);
});

test('Black sits out when every move would capture or give check', () => {
  const { move, fen } = blackReply('k7/P7/1K6/8/8/8/8/8 b - - 0 1');
  assert.equal(move, null);
  assert.equal(new Chess(fen).turn(), 'w');
});

test('illegal moves are refused', () => assert.equal(play(root, startPosition(root), 'c2', 'c6'), null));
