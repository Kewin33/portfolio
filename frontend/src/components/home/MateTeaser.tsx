"use client";

import { useRef } from 'react';
import dynamic from 'next/dynamic';
import { useInView } from 'framer-motion';

const placeholder = <div className="aspect-square w-full max-w-[30rem] animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />;
const MateGame = dynamic(() => import('@/components/board/MateGame'), { ssr: false, loading: () => placeholder });

/** Chess rules are only downloaded when the visitor gets near the board. */
export default function MateTeaser() {
  const ref = useRef<HTMLDivElement | null>(null);
  const near = useInView(ref, { once: true, margin: '400px' });
  return <div ref={ref}>{near ? <MateGame /> : placeholder}</div>;
}
