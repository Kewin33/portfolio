import type { PuzzleItem, PuzzleProgress } from '@/components/chess/puzzles/types';
import { api } from '@/lib/api';

const PATH = '/api/chess/puzzles';

export const fetchPuzzles = () => api<{ items: PuzzleItem[]; hasAdminPuzzles: boolean }>(PATH);

export const fetchMyPuzzleProgress = () => api<PuzzleProgress>(`${PATH}/progress/me`);

export const recordSolvedAttempt = async (puzzleId: string) =>
  (await api<{ progress: PuzzleProgress }>(`${PATH}/${puzzleId}/attempt`, { method: 'POST', body: { solved: true } })).progress;

export async function fetchRole(): Promise<string | null> {
  if (!localStorage.getItem('token')) return null;
  const user = await api<{ role?: string }>('/api/auth/me').catch(() => null);
  return user?.role ?? null;
}

export const fetchAdminPuzzles = async () => (await api<{ items?: PuzzleItem[] }>(`${PATH}/admin`)).items ?? [];

export const savePuzzle = async (item: Partial<PuzzleItem>) => (await api<{ item: PuzzleItem }>(PATH, { method: 'POST', body: item })).item;

export const removePuzzle = (puzzleId: string) => api<unknown>(`${PATH}/${puzzleId}`, { method: 'DELETE' });

export const reorderAdminPuzzles = async (ids: string[]) =>
  (await api<{ items?: PuzzleItem[] }>(`${PATH}/admin/reorder`, { method: 'POST', body: { ids } })).items ?? [];
