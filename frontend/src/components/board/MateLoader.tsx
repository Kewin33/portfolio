"use client";

import dynamic from 'next/dynamic';

/** In the browser only: the position depends on today's date. */
export default dynamic(() => import('./MateGame'), {
  ssr: false,
  loading: () => <div className="aspect-square w-full max-w-[30rem] animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />,
});
