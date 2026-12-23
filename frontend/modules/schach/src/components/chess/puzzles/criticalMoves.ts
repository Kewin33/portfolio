import type StockfishWorker from '@/hooks/chess/useStockfish';

/** Asks the local engine for the 2 to 4 strongest moves. Empty if it does not answer in time. */
export function findCriticalMoves(worker: StockfishWorker, fen: string): Promise<string[]> {
  return new Promise((resolve) => {
    const count = 2 + Math.floor(Math.random() * 3);
    const lines = new Map<number, string>();

    const handleMessage = (data: unknown) => {
      if (typeof data !== 'string') return;
      const text = data.trim();

      if (text.startsWith('info')) {
        const match = text.match(/multipv\s+(\d+).*?\spv\s+([a-h][1-8][a-h][1-8][qrbn]?)/i);
        if (match) lines.set(Number(match[1]), match[2].toLowerCase());
        return;
      }

      if (!text.startsWith('bestmove')) return;
      worker.onMessage = null;
      const best = text.split(' ')[1];
      const unique = [...new Set([...lines.entries()].sort((a, b) => a[0] - b[0]).map(([, move]) => move))];
      if (best && best !== '(none)' && !unique.includes(best.toLowerCase())) unique.unshift(best.toLowerCase());
      resolve(unique.slice(0, count));
    };

    worker.stop();
    worker.setOption('MultiPV', count);
    worker.onMessage = handleMessage;
    worker.worker.postMessage(`position fen ${fen}`);
    worker.worker.postMessage('go depth 12 movetime 3000');
    setTimeout(() => {
      if (worker.onMessage !== handleMessage) return;
      worker.onMessage = null;
      resolve([]);
    }, 8000);
  });
}
