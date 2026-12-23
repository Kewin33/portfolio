'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Dialog } from 'radix-ui';
import { Target, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import PageLayout from '@/components/core/layout/PageLayout';
import PuzzlePlayer from '@/components/chess/puzzles/PuzzlePlayer';
import AdminPuzzleStudio from '@/components/chess/puzzles/AdminPuzzleStudio';
import CollectionGrid from '@/components/content/CollectionGrid';
import {
  fetchMyPuzzleProgress,
  fetchPuzzles,
  fetchRole,
  recordSolvedAttempt,
} from '@/components/chess/puzzles/api';
import { button } from '@/components/chess/styles';
import { PuzzleItem, PuzzleProgress } from '@/components/chess/puzzles/types';

const GUEST_PROGRESS_KEY = 'portfolio_guest_puzzle_progress_v1';

function emptyProgress(): PuzzleProgress {
  return {
    totalSolved: 0,
    canSolveToday: true,
    dailyLimit: 1,
    solvedPuzzleIds: [],
  };
}

function readGuestProgress(): PuzzleProgress {
  if (typeof window === 'undefined') return emptyProgress();
  try {
    const raw = localStorage.getItem(GUEST_PROGRESS_KEY);
    if (!raw) return emptyProgress();
    const parsed = JSON.parse(raw) as Partial<PuzzleProgress>;
    return {
      ...emptyProgress(),
      ...parsed,
      solvedPuzzleIds: Array.isArray(parsed.solvedPuzzleIds) ? parsed.solvedPuzzleIds : [],
    };
  } catch {
    return emptyProgress();
  }
}

function writeGuestProgress(progress: PuzzleProgress) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(GUEST_PROGRESS_KEY, JSON.stringify(progress));
}

export default function ChessPuzzlesPage() {
  const t = useTranslations('ChessPuzzles');

  const [items, setItems] = useState<PuzzleItem[]>([]);
  const [selectedId, setSelectedId] = useState<string>('');
  const [progress, setProgress] = useState<PuzzleProgress | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [topMessage, setTopMessage] = useState('');
  const [playerOpen, setPlayerOpen] = useState(false);

  const selectedPuzzle = useMemo(
    () => items.find((item) => item.id === selectedId) || items[0],
    [items, selectedId],
  );

  const collectionItems = useMemo(() => {
    const solvedSet = new Set(progress?.solvedPuzzleIds || []);
    const sorted = [...items].sort((a, b) => a.roadmapOrder - b.roadmapOrder);

    return sorted.map((puzzle) => {
      const solved = solvedSet.has(puzzle.id);
      return {
        id: puzzle.id,
        title: puzzle.title,
        onClick: () => {
          setSelectedId(puzzle.id);
          setPlayerOpen(true);
        },
        badgeIcon: /^\d+$/.test(puzzle.id)
          ? puzzle.id
          : String(puzzle.roadmapOrder || 0),
        solved,
      };
    });
  }, [items, progress]);

  const reload = useCallback(
    () =>
      Promise.all([fetchPuzzles(), fetchMyPuzzleProgress().catch(() => null), fetchRole()]).then(
        ([puzzleData, progressData, userRole]) => {
          setItems(puzzleData.items || []);
          setProgress(userRole ? progressData : readGuestProgress());
          setRole(userRole);
          if (puzzleData.items?.length) setSelectedId((prev) => prev || puzzleData.items[0].id);
        },
      ),
    [],
  );

  useEffect(() => {
    reload()
      .catch(() => setTopMessage(t('loadError')))
      .finally(() => setLoading(false));
  }, [reload, t]);

  const onSolved = async (puzzleId: string) => {
    if (!role) {
      const current = progress ?? readGuestProgress();
      if (current.solvedPuzzleIds.includes(puzzleId)) {
        setTopMessage(t('solvedGuest'));
        return;
      }
      const next: PuzzleProgress = {
        ...current,
        totalSolved: (current.totalSolved || 0) + 1,
        solvedPuzzleIds: [...current.solvedPuzzleIds, puzzleId],
        lastSolvedDate: new Date().toISOString(),
      };
      setProgress(next);
      writeGuestProgress(next);
      setTopMessage(t('solvedGuest'));
      return;
    }

    try {
      setProgress(await recordSolvedAttempt(puzzleId));
      setTopMessage(t('solvedSaved'));
    } catch {
      setTopMessage(t('saveError'));
    }
  };

  return (
      <PageLayout title={t('title')} subtitle={t('subtitle')}>
        <div className="space-y-5">
          <section className="rounded-2xl border border-slate-300 dark:border-slate-700 bg-gradient-to-r from-blue-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="rounded-lg p-2 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300">
                <Target className="w-4 h-4" />
              </div>
              <div>
              <div className="text-xs uppercase tracking-wide text-slate-600 dark:text-slate-300">{t('counterLabel')}</div>
              <div className="text-2xl font-bold">{progress?.totalSolved ?? 0}</div>
              </div>
            </div>
            <div className="text-sm text-slate-600 dark:text-slate-300">
              {role ? (
                t('trackingSignedIn')
              ) : (
                <span>
                  {t('trackingGuest')} {' '}
                  <Link href="/login" className="inline-flex min-h-11 items-center underline font-medium">
                    {t('register')}
                  </Link>
                </span>
              )}
            </div>
          </section>

          {topMessage && (
            <section className="rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50/80 dark:bg-blue-950/20 px-4 py-3 text-sm">
              {topMessage}
            </section>
          )}

          {items.length > 0 && (
            <section>
              <h2 className="text-xl font-semibold mb-3">{t('selectPuzzle')}</h2>
              <CollectionGrid items={collectionItems} columns={6} variant="dense" />
            </section>
          )}

          <section>
            {loading && <div className="text-sm text-slate-600 dark:text-slate-300">{t('loading')}</div>}
            {!loading && !selectedPuzzle && <div className="text-sm text-slate-600 dark:text-slate-300">{t('noPuzzles')}</div>}
          </section>

          <Dialog.Root open={playerOpen && !!selectedPuzzle} onOpenChange={setPlayerOpen}>
            <Dialog.Portal>
              <Dialog.Overlay className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm" />
              <Dialog.Content
                aria-describedby={undefined}
                className="fixed inset-x-2 top-2 z-50 mx-auto flex max-h-[calc(100dvh-1rem)] max-w-6xl flex-col overflow-hidden rounded-2xl border border-slate-300 bg-white text-slate-900 shadow-2xl sm:inset-x-6 sm:top-6 sm:max-h-[calc(100dvh-3rem)] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-4 py-2 dark:border-slate-700">
                  <Dialog.Title className="text-lg font-semibold">{selectedPuzzle?.title}</Dialog.Title>
                  <Dialog.Close className={`${button} w-11 shrink-0 !px-0`} aria-label={t('closePuzzle')}>
                    <X className="h-4 w-4" />
                  </Dialog.Close>
                </div>
                <div className="overflow-y-auto p-3 sm:p-4">
                  {selectedPuzzle && <PuzzlePlayer key={selectedPuzzle.id} puzzle={selectedPuzzle} onSolved={onSolved} />}
                </div>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>

          {role === 'admin' && <AdminPuzzleStudio onChanged={reload} />}
        </div>
      </PageLayout>
  );
}