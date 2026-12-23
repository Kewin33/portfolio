"use client";

import { useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Lightbulb, Plus, Wand2 } from 'lucide-react';
import PageLayout from '@/components/core/layout/PageLayout';
import {
  exportBingoCardsPdf,
  generateBingoCards,
  sanitizeQuestions
} from '@/utils/chess/bingoPdf';
import {
  checkBrowserWebLLMSupport,
  generateLocalSuggestions
} from '@/utils/chess/AILmSuggestions';

const DEFAULT_DE_QUESTIONS = [
  'dir 5 Länder in Afrika aufsagt',
  'dir 5 Länder in Südamerika aufsagt',
  '5 Namen von anderen Kindern in der Freizeit nennt',
  'dir 10 Liegestütze vormacht',
  'dir erklären kann, was six-seven bedeutet',
  '2 Nachkommastellen der Zahl e sagen kann',
  'die Fackel an eine andere Person weitergibt',
  'weiss, wann es Frühstück gibt',
  'im gleichen Monat Geburtstag hat',
  'mit dir 10 Hampelmänner macht',
  'dir einen High Five gibt',
  'zum ersten Mal auf dieser Freizeit ist',
  'mit der Zunge die Nase berühren kann',
  'die gleiche Lieblingsfarbe wie du hat',
  'junger als 9 Jahre alt ist',
  'mindestens Turmlevel 13 in Clash Royale hat'
];

const DEFAULT_EN_QUESTIONS = [
  'can name 5 countries in Africa for you',
  'can name 5 countries in South America for you',
  'can name 5 kids from this camp',
  'shows you 10 push-ups',
  'can explain what six-seven means',
  'can tell you 2 digits of e after the decimal point',
  'passes the torch to another person',
  'knows when breakfast starts',
  'has birthday in the same month as you',
  'does 10 jumping jacks with you',
  'gives you a high five',
  'is at this camp for the first time',
  'can touch their nose with their tongue',
  'has the same favorite color as you',
  'is younger than 9 years old',
  'has at least tower level 13 in Clash Royale'
];

const BINGO_SIZE = 4;

export default function BingoGeneratorPage() {
  const t = useTranslations('BingoGenerator');
  const locale = useLocale();
  const [rawQuestions, setRawQuestions] = useState(
    (locale === 'de' ? DEFAULT_DE_QUESTIONS : DEFAULT_EN_QUESTIONS).join('\n')
  );
  const [cardCount, setCardCount] = useState(24);
  const [suggestionCount, setSuggestionCount] = useState(10);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [suggestSource, setSuggestSource] = useState<string>('');
  const [suggestRuntime, setSuggestRuntime] = useState<string>('');
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [status, setStatus] = useState<string>('');

  const questions = useMemo(() => sanitizeQuestions(rawQuestions.split('\n')), [rawQuestions]);
  const minNeeded = BINGO_SIZE * BINGO_SIZE;

  const appendQuestion = (question: string) => {
    if (!question.trim()) return;

    setRawQuestions((current) => {
      const merged = sanitizeQuestions([...current.split('\n'), question]);
      return merged.join('\n');
    });
  };

  const fetchSuggestions = async () => {
    setIsSuggesting(true);
    setStatus('');

    try {
      const support = await checkBrowserWebLLMSupport();
      if (!support.supported) {
        setSuggestions([]);
        setSuggestSource('fallback');
        setSuggestRuntime('none');
        setStatus(t('status.browserTooOld', { reason: support.reason ?? 'Unsupported browser' }));
        return;
      }

      const data = await generateLocalSuggestions({
        existingQuestions: questions,
        count: suggestionCount,
        locale
      });

      setSuggestions(sanitizeQuestions(data.suggestions ?? []));
      setSuggestSource(String(data.source ?? ''));
      setSuggestRuntime(String(data.runtime ?? ''));
      if (!data.suggestions.length) setStatus(t('status.noSuggestions'));
    } catch {
      setSuggestions([]);
      setSuggestSource('');
      setSuggestRuntime('');
      setStatus(t('status.suggestError'));
    } finally {
      setIsSuggesting(false);
    }
  };

  const generatePdf = () => {
    try {
      const cards = generateBingoCards(questions, cardCount, BINGO_SIZE);
      exportBingoCardsPdf({
        cards,
        title: t('pdf.title'),
        subtitle: t('pdf.subtitle'),
        fileName: `bingo-karten-${cardCount}.pdf`
      });
      setStatus(t('status.pdfReady', { count: cardCount }));
    } catch {
      setStatus(t('status.tooFew', { min: minNeeded }));
    }
  };

  return (
    <PageLayout title={t('title')} subtitle={t('subtitle')}>
      <div className="mx-auto w-full max-w-6xl grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-6">
        <section className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-900 p-5">
          <h2 className="text-lg font-semibold mb-3">{t('editor.title')}</h2>

          <label className="block text-sm mb-2 text-slate-600 dark:text-slate-300">
            {t('editor.label')}
          </label>
          <textarea
            value={rawQuestions}
            onChange={(e) => setRawQuestions(e.target.value)}
            rows={18}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 px-3 py-2 text-sm leading-6"
            placeholder={t('editor.placeholder')}
          />

          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
            <label className="text-sm text-slate-600 dark:text-slate-300">
              {t('editor.cardCount')}
              <input
                type="number"
                min={1}
                max={200}
                value={cardCount}
                onChange={(e) => setCardCount(Math.min(200, Math.max(1, Number(e.target.value) || 1)))}
                className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 min-h-11 px-3 py-2"
              />
            </label>

            <label className="text-sm text-slate-600 dark:text-slate-300">
              {t('editor.suggestionCount')}
              <input
                type="number"
                min={1}
                max={24}
                value={suggestionCount}
                onChange={(e) => setSuggestionCount(Math.min(24, Math.max(1, Number(e.target.value) || 1)))}
                className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 min-h-11 px-3 py-2"
              />
            </label>
          </div>

          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={generatePdf}
              className="inline-flex items-center min-h-11 gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 text-sm"
            >
              <Plus size={16} />
              {t('editor.generatePdf')}
            </button>
            <p className="text-sm text-slate-600 dark:text-slate-300 self-center">
              {t('editor.summary', { total: questions.length, min: minNeeded })}
            </p>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-900 p-5">
          <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
            <Wand2 size={18} /> {t('ai.title')}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">{t('ai.description')}</p>

          <button
            type="button"
            onClick={fetchSuggestions}
            disabled={isSuggesting}
            className="inline-flex items-center min-h-11 gap-2 rounded-xl border border-blue-500 text-blue-600 dark:text-blue-300 px-4 py-2 text-sm disabled:opacity-60"
          >
            <Lightbulb size={16} />
            {isSuggesting ? t('ai.loading') : t('ai.fetch')}
          </button>

          {suggestSource && (
            <p className="mt-3 text-xs text-slate-600 dark:text-slate-400">
              {t('ai.source', { source: suggestSource })}
            </p>
          )}
          {suggestRuntime && (
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              {t('ai.runtime', { runtime: suggestRuntime })}
            </p>
          )}

          <ul className="mt-4 space-y-2 max-h-[420px] overflow-auto pr-1">
            {isSuggesting &&
              Array.from({ length: Math.min(6, suggestionCount) }).map((_, index) => (
                <li
                  key={`skeleton-${index}`}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 p-3 animate-pulse"
                >
                  <div className="h-4 w-11/12 rounded bg-slate-200 dark:bg-slate-700" />
                  <div className="mt-2 h-4 w-2/3 rounded bg-slate-200 dark:bg-slate-700" />
                  <div className="mt-3 h-3 w-20 rounded bg-slate-200 dark:bg-slate-700" />
                </li>
              ))}

            {suggestions.map((suggestion) => (
              <li key={suggestion} className="rounded-lg border border-slate-200 dark:border-slate-700 p-3 text-sm">
                <p>{suggestion}</p>
                <button
                  type="button"
                  onClick={() => appendQuestion(suggestion)}
                  className="mt-2 text-xs text-blue-600 dark:text-blue-300 hover:underline"
                >
                  {t('ai.add')}
                </button>
              </li>
            ))}
          </ul>

          {status && <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">{status}</p>}
        </section>
      </div>
    </PageLayout>
  );
}
