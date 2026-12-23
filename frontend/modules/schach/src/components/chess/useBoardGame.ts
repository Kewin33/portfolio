import { useState } from 'react';
import { Chess, Square } from 'chess.js';
import {
  gameFromFen,
  rebuildFensFromMoves,
  START_FEN,
  stripPgnHeaders,
  type Piece,
} from '@/components/chess/chessBoardModel';

export type PromotionChoice = 'q' | 'r' | 'b' | 'n';

interface BoardGameOptions {
  initialFen?: string;
  initialEditMode: boolean;
  onMove?: (move: { san: string; uci: string; fen: string }) => void;
  onPositionChange?: (fen: string) => void;
}

/** Position, move history and setup mode of one board. Remount (key) to start over. */
export function useBoardGame({ initialFen, initialEditMode, onMove, onPositionChange }: BoardGameOptions) {
  const [initialGame] = useState(() => gameFromFen(initialFen));
  const [game, setGame] = useState(initialGame);
  const [historyFens, setHistoryFens] = useState(() => [initialGame.fen()]);
  const [positionIndex, setPositionIndex] = useState(0);
  const [editMode, setEditMode] = useState(initialEditMode);
  const [selectedPiece, setSelectedPiece] = useState<Piece | null>(null);
  const [pendingPromotion, setPendingPromotion] = useState<{ from: string; to: string } | null>(null);
  const [inputFen, setInputFen] = useState(() => initialGame.fen());
  const [inputPgn, setInputPgn] = useState('');

  const currentFen = historyFens[positionIndex] || historyFens[0] || START_FEN;
  const moves = game.history();

  const show = (nextGame: Chess, fens: string[]) => {
    const index = fens.length - 1;
    setGame(nextGame);
    setHistoryFens(fens);
    setPositionIndex(index);
    setInputFen(fens[index]);
    setInputPgn(stripPgnHeaders(nextGame.pgn()));
    onPositionChange?.(fens[index]);
  };

  /** Replaces the whole game with a single position without history. */
  const setPosition = (fen: string) => {
    const next = new Chess(fen);
    show(next, [next.fen()]);
    setInputPgn('');
  };

  const replayTo = (index: number) => {
    const replay = new Chess(historyFens[0] || START_FEN);
    for (let i = 0; i < index; i += 1) replay.move(moves[i]);
    return replay;
  };

  const makeMove = (move: { from: string; to: string; promotion?: string }) => {
    try {
      const replay = replayTo(positionIndex);
      const result = replay.move(move);
      if (!result) return false;
      const fens = rebuildFensFromMoves(historyFens[0] || START_FEN, replay.history());
      show(replay, fens);
      onMove?.({
        san: result.san,
        uci: `${result.from}${result.to}${result.promotion || ''}`.toLowerCase(),
        fen: fens[fens.length - 1],
      });
      return true;
    } catch {
      return false;
    }
  };

  const editBoard = (change: (board: Chess) => boolean) => {
    try {
      const board = new Chess(currentFen);
      if (!change(board)) return false;
      setPosition(board.fen());
      return true;
    } catch {
      // chess.js rejects positions without exactly one king per side
      return false;
    }
  };

  const onDrop = ({ sourceSquare, targetSquare }: { sourceSquare: string; targetSquare: string | null }) => {
    if (!targetSquare) return false;
    if (editMode) {
      return editBoard((board) => {
        const piece = board.get(sourceSquare as Square);
        if (!piece) return false;
        board.remove(sourceSquare as Square);
        board.put(piece, targetSquare as Square);
        return true;
      });
    }

    const piece = new Chess(currentFen).get(sourceSquare as Square);
    const lastRank = piece?.color === 'w' ? '8' : '1';
    if (piece?.type === 'p' && targetSquare[1] === lastRank) {
      setPendingPromotion({ from: sourceSquare, to: targetSquare });
      return false;
    }
    return makeMove({ from: sourceSquare, to: targetSquare });
  };

  const onSquareClick = ({ square }: { square: string }) => {
    if (!editMode) return;
    editBoard((board) => {
      if (selectedPiece) board.put(selectedPiece, square as Square);
      else board.remove(square as Square);
      return true;
    });
  };

  const goToMove = (index: number) => {
    const bounded = Math.max(0, Math.min(index, historyFens.length - 1));
    setPositionIndex(bounded);
    setInputFen(historyFens[bounded]);
    setInputPgn(stripPgnHeaders(replayTo(bounded).pgn()));
    onPositionChange?.(historyFens[bounded]);
  };

  const playUciMove = (uci: string) => {
    const move = uci.trim().toLowerCase();
    if (move.length < 4) return false;
    return makeMove({ from: move.slice(0, 2), to: move.slice(2, 4), promotion: move[4] });
  };

  const applyPromotion = (promotion: PromotionChoice) => {
    if (!pendingPromotion) return;
    makeMove({ ...pendingPromotion, promotion });
    setPendingPromotion(null);
  };

  const reset = () => {
    setPosition(START_FEN);
    setEditMode(false);
    setPendingPromotion(null);
  };

  // Both loaders ignore invalid input: the user may still be typing.
  const changeFenInput = (value: string) => {
    if (value.trim()) {
      try {
        setPosition(value.trim());
        setEditMode(false);
      } catch {}
    }
    setInputFen(value);
    if (value.trim()) setInputPgn('');
  };

  const changePgnInput = (value: string) => {
    if (value.trim()) {
      try {
        const parsed = new Chess();
        parsed.loadPgn(value.trim());
        show(parsed, rebuildFensFromMoves(START_FEN, parsed.history()));
        setEditMode(false);
      } catch {}
    } else {
      setInputFen(currentFen);
    }
    setInputPgn(value);
  };

  return {
    currentFen,
    moves,
    positionIndex,
    editMode,
    selectedPiece,
    pendingPromotion,
    inputFen,
    inputPgn,
    onDrop,
    onSquareClick,
    goToMove,
    playUciMove,
    applyPromotion,
    cancelPromotion: () => setPendingPromotion(null),
    reset,
    toggleEditMode: () => setEditMode((value) => !value),
    selectPiece: setSelectedPiece,
    changeFenInput,
    changePgnInput,
  };
}
