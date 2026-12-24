"use client";

import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { ExternalLink } from 'lucide-react';
import PageLayout from '@/components/core/layout/PageLayout';

const HEX = '0123456789abcdef';
const block = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => HEX[b >> 4] + HEX[b & 15]).join('');

export default function FhePage() {
  const t = useTranslations('Fhe');
  const [text, setText] = useState('');
  const [cipher, setCipher] = useState<string[]>([]);

  // Fresh randomness on every change, like real encryption: equal letters never look equal.
  const change = (value: string) => {
    setText(value);
    setCipher(Array.from(value, block));
  };

  // The example types itself, so the idea is clear before anyone touches the keyboard.
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);
  const stop = () => clearInterval(timer.current);
  const play = () => {
    stop();
    const example = t('example');
    let length = matchMedia('(prefers-reduced-motion: reduce)').matches ? example.length - 1 : 0;
    timer.current = setInterval(() => {
      change(example.slice(0, ++length));
      if (length >= example.length) stop();
    }, 55);
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps -- once, when the page opens
  useEffect(() => (play(), stop), []);

  return (
    <PageLayout title={t('title')} subtitle={t('subtitle')}>
      <section>
        <label htmlFor="question" className="block text-lg font-semibold">{t('label')}</label>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row">
          <input
            id="question"
            value={text}
            maxLength={120}
            onChange={(e) => {
              stop();
              change(e.target.value);
            }}
            placeholder={t('placeholder')}
            className="min-h-14 min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-5 text-lg placeholder:text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:placeholder:text-slate-300"
          />
          <button type="button" onClick={play} className="min-h-14 rounded-xl bg-blue-600 px-6 font-medium text-white transition-colors hover:bg-blue-700">
            {t('play')}
          </button>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="min-h-52 rounded-3xl bg-gradient-to-br from-white to-blue-50 p-6 dark:from-slate-900 dark:to-blue-950">
            <h2 className="font-semibold text-blue-700 dark:text-blue-300">{t('you')}</h2>
            <p className="mt-4 break-words text-2xl font-medium leading-snug">{text || t('empty')}</p>
          </div>
          <div className="min-h-52 rounded-3xl bg-slate-900 p-6 text-slate-100 dark:bg-teal-950">
            <h2 className="font-semibold text-teal-200">{t('server')}</h2>
            <p className="mt-4 h-36 overflow-y-auto break-all font-mono text-sm leading-relaxed" aria-hidden={cipher.length > 0}>
              {cipher.length ? cipher.join(' ') : t('empty')}
            </p>
            <p className="mt-3 text-sm">{t('leak', { tokens: t('tokens', { count: cipher.length }) })}</p>
          </div>
        </div>
        <p className="mt-4 max-w-3xl text-slate-600 dark:text-slate-300">{t('note')}</p>
      </section>

      <section>
        <h2 className="text-3xl font-bold text-blue-700 dark:text-teal-200">{t('howTitle')}</h2>
        <p className="mt-4 max-w-3xl text-lg leading-relaxed text-slate-700 dark:text-slate-200">{t('analogy')}</p>
        <ol className="mt-6 grid gap-8 md:grid-cols-3">
          {([1, 2, 3] as const).map((n) => (
            <li key={n}>
              <h3 className="text-xl font-semibold">{n}. {t(`how${n}Title`)}</h3>
              <p className="mt-2 text-lg leading-relaxed text-slate-700 dark:text-slate-200">{t(`how${n}`)}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="max-w-3xl">
        <h2 className="text-3xl font-bold text-blue-700 dark:text-teal-200">{t('hardTitle')}</h2>
        <p className="mt-4 text-lg leading-relaxed text-slate-700 dark:text-slate-200">{t('hard')}</p>
      </section>

      <section>
        <h2 className="text-3xl font-bold text-blue-700 dark:text-teal-200">{t('stackTitle')}</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {(['heat', 'perseus'] as const).map((name) => (
            <div key={name} className="rounded-3xl bg-gradient-to-br from-white to-blue-50 p-6 dark:from-slate-900 dark:to-blue-950">
              <h3 className="text-2xl font-semibold">{t(`${name}Title`)}</h3>
              <p className="mt-2 text-lg leading-relaxed text-slate-700 dark:text-slate-200">{t(name)}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 max-w-3xl text-slate-600 dark:text-slate-300">{t('credit')}</p>
      </section>

      <section>
        <h2 className="text-3xl font-bold text-blue-700 dark:text-teal-200">{t('resultTitle')}</h2>
        <p className="mt-4 max-w-3xl text-lg leading-relaxed text-slate-700 dark:text-slate-200">{t('result')}</p>
        <dl className="mt-6 grid gap-6 sm:grid-cols-3">
          {([1, 2, 3] as const).map((n) => (
            <div key={n} className="flex flex-col-reverse justify-end">
              <dt className="text-slate-600 dark:text-slate-300">{t(`r${n}t`)}</dt>
              <dd className="text-4xl font-bold">{t(`r${n}`)}</dd>
            </div>
          ))}
        </dl>
        <h3 className="mt-10 text-2xl font-semibold">{t('goalTitle')}</h3>
        <p className="mt-2 max-w-3xl text-lg leading-relaxed text-slate-700 dark:text-slate-200">{t('goal')}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          {([['code', 'https://github.com/Kewin33/perseus'], ['code2', 'https://github.com/gladia-research-group/heat']] as const).map(([key, href]) => (
            <a key={key} href={href} target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-slate-300 px-5 font-medium transition-colors hover:bg-slate-100 dark:border-slate-600 dark:hover:bg-slate-800">
              {t(key)} <ExternalLink size={18} />
            </a>
          ))}
        </div>
      </section>
    </PageLayout>
  );
}
