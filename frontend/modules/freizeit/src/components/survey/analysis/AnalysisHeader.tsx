"use client";

import { useTranslations } from 'next-intl';
import { input, muted, primary, secondary } from '../styles';
import type { Weights } from './stats';

export default function AnalysisHeader({ filename, onReset, weights, onWeights }: {
  filename: string;
  onReset: () => void;
  weights: Weights;
  onWeights: (weights: Weights) => void;
}) {
  const t = useTranslations('SurveyTool.analysis');
  const total = weights.mean + weights.sd || 1;

  return (
    <header className="space-y-3">
      <div>
        <h2 className="break-words text-xl font-bold">{t('headerTitle', { file: filename })}</h2>
        <p className={muted}>{t('headerSubtitle')}</p>
      </div>
      <div className="flex flex-wrap items-end gap-2">
        {(['mean', 'sd'] as const).map((key) => (
          <label key={key} className="text-sm">
            {t(key === 'mean' ? 'weightMean' : 'weightSd')}
            <input
              type="number"
              step="0.05"
              min="0"
              max="1"
              value={weights[key]}
              onChange={(e) => onWeights({ ...weights, [key]: Math.min(1, Math.max(0, parseFloat(e.target.value) || 0)) })}
              className={`${input} mt-1 block w-24`}
            />
          </label>
        ))}
        <button type="button" className={primary} onClick={() => onWeights({ mean: weights.mean / total, sd: weights.sd / total })}>
          {t('normalize')}
        </button>
        <button type="button" className={secondary} onClick={onReset}>{t('otherFile')}</button>
      </div>
    </header>
  );
}
