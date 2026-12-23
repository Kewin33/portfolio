export type PieceType = 'k' | 'q' | 'r' | 'b' | 'n' | 'p';

export const FILES = 'abcdefgh';

const STRAIGHT = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const DIAGONAL = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
const KNIGHT = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];

/** Squares a white piece reaches on this board, own pieces block the way. */
export function reach(type: PieceType, square: string, occupied: ReadonlySet<string>): string[] {
  const file = FILES.indexOf(square[0]);
  const rank = Number(square[1]);
  const walk = (steps: number[][], far: number) =>
    steps.flatMap(([df, dr]) => {
      const found: string[] = [];
      for (let i = 1; i <= far; i++) {
        const f = FILES[file + df * i];
        const r = rank + dr * i;
        if (!f || r < 1 || r > 8 || occupied.has(`${f}${r}`)) break;
        found.push(`${f}${r}`);
      }
      return found;
    });
  switch (type) {
    case 'q': return walk([...STRAIGHT, ...DIAGONAL], 7);
    case 'r': return walk(STRAIGHT, 7);
    case 'b': return walk(DIAGONAL, 7);
    case 'n': return walk(KNIGHT, 1);
    case 'k': return walk([...STRAIGHT, ...DIAGONAL], 1);
    case 'p': return walk([[0, 1]], rank === 2 ? 2 : 1);
  }
}

/** The same colours for boards made with react-chessboard. */
export const BOARD_STYLE = {
  lightSquareStyle: { backgroundColor: '#dbeafe' },
  darkSquareStyle: { backgroundColor: '#6f9fd8' },
  lightSquareNotationStyle: { color: '#1e40af' },
  darkSquareNotationStyle: { color: '#0b1b3f' },
};
