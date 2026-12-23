import { Chess } from 'chess.js';
import { PuzzleItem, PuzzleMoveNode } from '@/components/chess/puzzles/types';

type TreeNode<T> = { moveUci: string; children: T[] };

export function buildLinearTree(moves: string[]): PuzzleMoveNode[] {
  return moves.reduceRight<PuzzleMoveNode[]>((children, moveUci) => [{ moveUci, children }], []);
}

export function normalizePuzzleTree(item: PuzzleItem): PuzzleMoveNode[] {
  if (Array.isArray(item.solutionTree) && item.solutionTree.length > 0) {
    return lowerCaseTree(item.solutionTree);
  }
  return buildLinearTree(item.solutionUci || []);
}

function lowerCaseTree(nodes: PuzzleMoveNode[]): PuzzleMoveNode[] {
  return nodes.map((node) => ({
    moveUci: (node.moveUci || '').toLowerCase(),
    children: lowerCaseTree(node.children || []),
  }));
}

export function cloneTree<T extends TreeNode<T>>(nodes: T[]): T[] {
  return nodes.map((node) => ({ ...node, children: cloneTree(node.children || []) }));
}

/** Nodes along a path of child indices, stopping at the first index that does not exist. */
export function nodesAlongPath<T extends TreeNode<T>>(nodes: T[], path: number[]): T[] {
  const out: T[] = [];
  let cursor = nodes;
  for (const index of path) {
    const node = cursor[index];
    if (!node) break;
    out.push(node);
    cursor = node.children || [];
  }
  return out;
}

export function nodeAt<T extends TreeNode<T>>(nodes: T[], path: number[]): T | null {
  const found = nodesAlongPath(nodes, path);
  return path.length && found.length === path.length ? found[found.length - 1] : null;
}

/** Copy of the tree with `node` appended below `parentPath`, or null if the parent is missing. */
export function appendNode<T extends TreeNode<T>>(
  nodes: T[],
  parentPath: number[],
  node: T,
): { tree: T[]; path: number[] } | null {
  const tree = cloneTree(nodes);
  const siblings = parentPath.length ? nodeAt(tree, parentPath)?.children : tree;
  if (!siblings) return null;
  siblings.push(node);
  return { tree, path: [...parentPath, siblings.length - 1] };
}

export function removeNode<T extends TreeNode<T>>(nodes: T[], path: number[]): T[] {
  const tree = cloneTree(nodes);
  const siblings = path.length > 1 ? nodeAt(tree, path.slice(0, -1))?.children : tree;
  siblings?.splice(path[path.length - 1], 1);
  return tree;
}

export function samePath(a: number[], b: number[]) {
  return a.length === b.length && a.every((value, index) => value === b[index]);
}

export function parseUci(uci: string) {
  return { from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci.length > 4 ? uci[4] : undefined };
}

/** Position after the moves; stops at the first illegal or half typed one. */
export function replayFen(startFen: string, moves: string[]): string {
  try {
    const game = new Chess(startFen);
    for (const move of moves) {
      try {
        game.move(parseUci(move.toLowerCase()));
      } catch {
        break;
      }
    }
    return game.fen();
  } catch {
    return startFen;
  }
}

export function uciToSanAndFen(startFen: string, uci: string): { san: string; fen: string } {
  try {
    const game = new Chess(startFen);
    const result = game.move(parseUci(uci.toLowerCase()));
    return { san: result.san, fen: game.fen() };
  } catch {
    return { san: uci, fen: startFen };
  }
}

export function sameTree<A extends TreeNode<A>, B extends TreeNode<B>>(a: A[], b: B[]): boolean {
  return (
    a.length === b.length &&
    a.every(
      (node, i) =>
        node.moveUci.toLowerCase() === b[i].moveUci.toLowerCase() && sameTree(node.children || [], b[i].children || []),
    )
  );
}

export function firstLineFromTree(nodes: PuzzleMoveNode[]): string[] {
  const out: string[] = [];
  let cursor = nodes;
  while (cursor.length > 0) {
    out.push(cursor[0].moveUci);
    cursor = cursor[0].children || [];
  }
  return out;
}

export function maxTreeDepth(nodes: PuzzleMoveNode[]): number {
  return Math.max(0, ...nodes.map((node) => 1 + maxTreeDepth(node.children || [])));
}

export function findChildrenForPath(nodes: PuzzleMoveNode[], moves: string[]): PuzzleMoveNode[] {
  return walk(nodes, moves) ?? [];
}

export function pathExists(nodes: PuzzleMoveNode[], moves: string[]): boolean {
  return walk(nodes, moves) !== null;
}

function walk(nodes: PuzzleMoveNode[], moves: string[]): PuzzleMoveNode[] | null {
  let cursor = nodes;
  for (const move of moves) {
    const next = cursor.find((node) => node.moveUci.toLowerCase() === move.toLowerCase());
    if (!next) return null;
    cursor = next.children || [];
  }
  return cursor;
}
