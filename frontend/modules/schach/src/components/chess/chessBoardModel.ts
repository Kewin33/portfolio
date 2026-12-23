import { Chess, Color, PieceSymbol } from 'chess.js';

export type Piece = { type: PieceSymbol; color: Color };

export const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

export const PIECES: Piece[] = (['w', 'b'] as const).flatMap((color) =>
  (['p', 'n', 'b', 'r', 'q', 'k'] as const).map((type) => ({ type, color })),
);

export function stripPgnHeaders(pgn: string): string {
  return pgn.replace(/^\[[^\]]*\]\s*$/gm, '').trim();
}

export function rebuildFensFromMoves(startFen: string, moves: string[]): string[] {
  const replay = new Chess(startFen);
  const fens = [replay.fen()];
  for (const san of moves) {
    replay.move(san);
    fens.push(replay.fen());
  }
  return fens;
}

/** Falls back to the start position if the FEN is missing or invalid. */
export function gameFromFen(fen?: string): Chess {
  try {
    return new Chess(fen || undefined);
  } catch {
    return new Chess();
  }
}
