import { useEffect, useMemo, useRef, useState } from 'react';
import StockfishWorker from '@/hooks/chess/useStockfish';
import { findCriticalMoves } from '@/components/chess/puzzles/criticalMoves';
import {
  appendNode,
  findChildrenForPath,
  maxTreeDepth,
  nodeAt,
  nodesAlongPath,
  normalizePuzzleTree,
  pathExists,
  removeNode,
  replayFen,
  sameTree,
} from '@/components/chess/puzzles/tree';
import { PuzzleItem } from '@/components/chess/puzzles/types';

export interface FlowNode {
  moveUci: string;
  source: 'user' | 'solution' | 'stockfish';
  children: FlowNode[];
}

/** The tree the player builds: own moves plus the critical replies still to be answered. */
export function usePuzzleAttempt(puzzle: PuzzleItem) {
  const [fen, setFen] = useState(puzzle.initialFen);
  const [tree, setTree] = useState<FlowNode[]>([]);
  const [lineMoves, setLineMoves] = useState<string[]>([]);
  const [activePath, setActivePath] = useState<number[]>([]);
  const [pendingPaths, setPendingPaths] = useState<number[][]>([]);
  const [userDepth, setUserDepth] = useState(0);
  // Bumped on every change, so a late engine answer for an older state is ignored.
  const versionRef = useRef(0);
  const workerRef = useRef<StockfishWorker | null>(null);
  const solutionTree = useMemo(() => normalizePuzzleTree(puzzle), [puzzle]);

  useEffect(() => {
    const worker = new StockfishWorker();
    worker.worker.postMessage('uci');
    worker.worker.postMessage('isready');
    workerRef.current = worker;
    return () => {
      worker.terminate();
      workerRef.current = null;
    };
  }, []);

  const showPath = (nodes: FlowNode[], path: number[]) => {
    const found = nodesAlongPath(nodes, path);
    const moves = found.map((node) => node.moveUci);
    versionRef.current += 1;
    setFen(replayFen(puzzle.initialFen, moves));
    setLineMoves(moves);
    setUserDepth(found.filter((node) => node.source === 'user').length);
    setActivePath(path);
    setPendingPaths([]);
  };

  /** Appends the replies below `parent` and marks them as open. */
  const addReplies = (base: FlowNode[], parent: number[], moves: string[], source: FlowNode['source']) => {
    let next = base;
    const paths: number[][] = [];
    for (const moveUci of moves) {
      const added = appendNode(next, parent, { moveUci, source, children: [] });
      if (!added) continue;
      next = added.tree;
      paths.push(added.path);
    }
    setTree(next);
    setPendingPaths(paths);
  };

  const play = async (moveUci: string, nextFen: string) => {
    if (pendingPaths.length > 0) return;
    const nextLine = [...lineMoves, moveUci.toLowerCase()];
    const user = appendNode(tree, activePath, { moveUci: moveUci.toLowerCase(), source: 'user', children: [] });
    if (!user) return;

    const version = ++versionRef.current;
    setTree(user.tree);
    setActivePath(user.path);
    setLineMoves(nextLine);
    setFen(nextFen);
    setUserDepth((depth) => depth + 1);

    const replies = findChildrenForPath(solutionTree, nextLine);
    if (replies.length > 0) {
      addReplies(user.tree, user.path, replies.map((node) => node.moveUci), 'solution');
      return;
    }

    // Off the solution: let the engine pose the replies, up to the depth of the solution.
    const worker = workerRef.current;
    if (!worker || pathExists(solutionTree, nextLine) || nextLine.length >= maxTreeDepth(solutionTree)) return;
    const engineMoves = await findCriticalMoves(worker, nextFen);
    if (version !== versionRef.current || !engineMoves.length) return;
    addReplies(user.tree, user.path, engineMoves, 'stockfish');
  };

  const select = (path: number[]) => {
    if (nodeAt(tree, path)) showPath(tree, path);
  };

  const remove = (path: number[]) => {
    if (nodeAt(tree, path)?.source !== 'user') return;
    const next = removeNode(tree, path);
    setTree(next);
    showPath(next, path.slice(0, -1));
  };

  const reset = () => {
    setTree([]);
    showPath([], []);
  };

  return {
    fen,
    tree,
    solutionTree,
    activePath,
    pendingPaths,
    userDepth,
    play,
    select,
    remove,
    reset,
    isSolved: () => sameTree(tree, solutionTree),
  };
}
