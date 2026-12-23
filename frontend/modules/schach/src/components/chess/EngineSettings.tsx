'use client';

import { useTranslations } from 'next-intl';

const DEPTH_STEPS = [10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30];
const LINE_STEPS = [1, 2, 3, 4, 5];

function StepSlider({ label, steps, value, onChange }: {
  label: string;
  steps: number[];
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="block text-slate-600 dark:text-slate-300">
      <span className="flex items-center justify-between">
        <span>{label}</span>
        <span className="font-mono">{value}</span>
      </span>
      <input
        type="range"
        min={0}
        max={steps.length - 1}
        step={1}
        value={Math.max(0, steps.indexOf(value))}
        onChange={(e) => onChange(steps[Number(e.target.value)])}
        aria-valuetext={String(value)}
        className="h-11 w-full accent-blue-600"
      />
    </label>
  );
}

export default function EngineSettings({ depth, multiPv, onDepthChange, onMultiPvChange }: {
  depth: number;
  multiPv: number;
  onDepthChange: (value: number) => void;
  onMultiPvChange: (value: number) => void;
}) {
  const t = useTranslations('ChessSidebar.controls');

  return (
    <div className="absolute left-3 right-3 top-full z-40 mt-2 space-y-1 rounded-lg border border-blue-200 bg-white p-3 text-xs shadow-xl dark:border-blue-800 dark:bg-slate-900">
      <StepSlider label={t('depth')} steps={DEPTH_STEPS} value={depth} onChange={onDepthChange} />
      <StepSlider label={t('lines')} steps={LINE_STEPS} value={multiPv} onChange={onMultiPvChange} />
    </div>
  );
}
