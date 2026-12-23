/** A share between 0 and 1 as a horizontal bar. The number next to it carries the information. */
export default function Bar({ share }: { share: number }) {
  return (
    <div aria-hidden className="h-3 min-w-0 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
      <div style={{ width: `${Math.round(share * 100)}%` }} className="h-full rounded-full bg-blue-600 dark:bg-blue-400" />
    </div>
  );
}
