export const input = 'min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100';
export const primary = 'min-h-11 rounded-lg bg-blue-600 px-5 font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-60';
export const quiet = 'min-h-11 rounded-lg px-4 font-medium transition-colors hover:bg-slate-200 disabled:opacity-40 dark:hover:bg-slate-700';
export const danger = 'min-h-11 rounded-lg px-4 font-medium text-red-700 transition-colors hover:bg-red-100 dark:text-red-300 dark:hover:bg-red-950';

export function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium">{label}{hint && <span className="ml-2 font-normal text-slate-600 dark:text-slate-300">{hint}</span>}</span>
      {children}
    </label>
  );
}

export type Notice = { text: string; error?: boolean };

export const Message = ({ notice }: { notice: Notice | null }) => (
  <p role="status" className={`min-h-6 ${notice?.error ? 'text-red-700 dark:text-red-300' : 'text-slate-600 dark:text-slate-300'}`}>{notice?.text}</p>
);

export const reason = (error: unknown) => (error instanceof Error ? error.message : String(error));
