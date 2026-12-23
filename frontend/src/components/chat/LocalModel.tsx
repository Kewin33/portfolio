"use client";

import { useState } from 'react';
import { useTranslations } from 'next-intl';

/** Opt-in: the answer is then written on the visitor's own device. */
export default function LocalModel({ active, onChange }: { active: boolean; onChange: (active: boolean) => void }) {
  const t = useTranslations('Chat.local');
  const [state, setState] = useState<'idle' | 'asking' | 'loading' | 'impossible' | 'failed'>('idle');
  const [percent, setPercent] = useState(0);
  const link = 'min-h-11 font-medium text-blue-700 underline underline-offset-4 dark:text-blue-300';

  async function load() {
    setState('loading');
    try {
      const { loadLocalModel, localModelPossible } = await import('@/lib/localModel');
      if (!(await localModelPossible())) return setState('impossible');
      await loadLocalModel(setPercent);
      setState('idle');
      onChange(true);
    } catch {
      setState('failed');
    }
  }

  return (
    <div className="mt-1 flex flex-wrap items-center gap-x-3 text-sm text-slate-600 dark:text-slate-300">
      {active ? (
        <><span>{t('active')}</span><button type="button" className={link} onClick={() => onChange(false)}>{t('stop')}</button></>
      ) : state === 'idle' ? (
        <button type="button" className={link} onClick={() => setState('asking')}>{t('offer')}</button>
      ) : state === 'asking' ? (
        <><span>{t('size')}</span><button type="button" className={link} onClick={() => void load()}>{t('load')}</button><button type="button" className={link} onClick={() => setState('idle')}>{t('cancel')}</button></>
      ) : (
        <span role="status" className="py-2.5">{state === 'loading' ? t('loading', { percent }) : t(state)}</span>
      )}
    </div>
  );
}
