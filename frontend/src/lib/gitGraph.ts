export type GraphItem = { start: string; end: string; /** May run on the main line. */ main: boolean };
export type Branch = {
  /** 0 is the main line. */
  lane: number;
  /** Row above which the line returns to the main line, or null while it is still running. */
  until: number | null;
  /** Over before anything else began: only a point on the main line. */
  point: boolean;
};

/** Lays out entries, newest first, like the output of "git log --graph". */
export function gitGraph(items: GraphItem[]): { branches: Branch[]; lanes: number } {
  const branches: Branch[] = items.map(({ end }, i) => {
    const until = end ? items.filter((other) => other.start > end).length : null;
    return { lane: 0, until, point: until === i };
  });
  let mainFree = items.length;
  // The row from which each lane is free again. Rows count down towards today.
  const free: number[] = [];
  for (let i = items.length - 1; i >= 0; i--) {
    const branch = branches[i];
    if (branch.point) continue;
    if (items[i].main && i < mainFree) {
      mainFree = branch.until ?? -1;
      continue;
    }
    // One row of distance, so that a returning line and a new one never share a curve.
    let lane = free.findIndex((row) => i <= row - 2);
    if (lane === -1) lane = free.push(0) - 1;
    free[lane] = branch.until ?? -1;
    branch.lane = lane + 1;
  }
  return { branches, lanes: free.length + 1 };
}
