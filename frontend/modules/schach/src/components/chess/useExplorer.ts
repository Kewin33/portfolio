import { useEffect, useState } from 'react';
import {
  API_BASE,
  ExplorerError,
  fetchWithCache,
  type OpeningResponse,
  type TablebaseResponse,
} from '@/components/chess/explorerApi';

export type ExplorerTab = 'masters' | 'lichess' | 'player';

export function useExplorer(fen: string) {
  const pieceCount = (fen.split(' ')[0].match(/[pnbrqk]/gi) || []).length;
  const mode = pieceCount <= 7 ? 'tablebase' : 'opening';
  const [tab, setTab] = useState<ExplorerTab>('masters');
  const [playerName, setPlayerName] = useState('');
  const [playerColor, setPlayerColor] = useState<'white' | 'black'>('white');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ExplorerError | Error | null>(null);
  const [opening, setOpening] = useState<OpeningResponse | null>(null);
  const [tablebase, setTablebase] = useState<TablebaseResponse | null>(null);
  const needsPlayer = mode === 'opening' && tab === 'player' && playerName.trim().length < 2;

  useEffect(() => {
    if (needsPlayer) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        setError(null);
        const fenParam = `fen=${encodeURIComponent(fen)}`;

        if (mode === 'tablebase') {
          const url = `${API_BASE}/api/chess/explorer/tablebase?${fenParam}`;
          setTablebase((await fetchWithCache(url, controller.signal)) as TablebaseResponse);
          return;
        }

        const player =
          tab === 'player' ? `&player=${encodeURIComponent(playerName.trim())}&color=${playerColor}` : '';
        const url = `${API_BASE}/api/chess/explorer/opening?source=${tab}${player}&${fenParam}`;
        setOpening((await fetchWithCache(url, controller.signal)) as OpeningResponse);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') setError(err as Error);
      } finally {
        setLoading(false);
      }
    }, 450);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [mode, tab, fen, playerName, playerColor, needsPlayer]);

  return {
    mode,
    tab,
    setTab,
    playerName,
    setPlayerName,
    playerColor,
    setPlayerColor,
    needsPlayer,
    loading,
    error: needsPlayer ? null : error,
    opening: needsPlayer ? null : opening,
    tablebase,
  };
}
