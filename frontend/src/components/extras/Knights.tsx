"use client";

import { useEffect, useState } from 'react';
import Piece from '@/components/board/Piece';
import { listen, send } from '@/lib/signals';

const CODE = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
type Drop = { left: number; size: number; delay: number; duration: number; white: boolean };

/** Konami code: it rains knights. */
export default function Knights() {
  const [drops, setDrops] = useState<Drop[]>([]);

  useEffect(() => {
    let position = 0;
    let timer: ReturnType<typeof setTimeout>;
    const onKey = (e: KeyboardEvent) => {
      position = e.key === CODE[position] ? position + 1 : Number(e.key === CODE[0]);
      if (position === CODE.length) {
        position = 0;
        send('knights');
      }
    };
    const stop = listen('knights', () => {
      clearTimeout(timer);
      setDrops(Array.from({ length: 36 }, () => ({ left: Math.random() * 100, size: 36 + Math.random() * 60, delay: Math.random() * 1.6, duration: 2.2 + Math.random() * 1.8, white: Math.random() > 0.5 })));
      timer = setTimeout(() => setDrops([]), 5800);
    });
    window.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', onKey);
      stop();
    };
  }, []);

  if (drops.length === 0) return null;
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[70] overflow-hidden">
      {drops.map((d, i) => (
        <span key={i} className="knight absolute top-0" style={{ left: `${d.left}%`, width: d.size, height: d.size, animationDelay: `${d.delay}s`, animationDuration: `${d.duration}s` }}>
          <Piece type="n" color={d.white ? 'w' : 'b'} className="h-full w-full" />
        </span>
      ))}
    </div>
  );
}
