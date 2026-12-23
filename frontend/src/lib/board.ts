export type PieceType = 'k' | 'q' | 'r' | 'b' | 'n' | 'p';

export const FILES = 'abcdefgh';

/** The same colours for boards made with react-chessboard. */
export const BOARD_STYLE = {
  lightSquareStyle: { backgroundColor: '#dbeafe' },
  darkSquareStyle: { backgroundColor: '#6f9fd8' },
  lightSquareNotationStyle: { color: '#1e40af' },
  darkSquareNotationStyle: { color: '#0b1b3f' },
};
