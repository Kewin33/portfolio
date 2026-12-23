"use client";

import { useEffect, useRef } from 'react';

const SQUARE = 56;
const STEPS = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
const TRAIL = 26;
const SECONDS_PER_MOVE = 0.9;

/** Fine lines behind the hero: knights hop across an endless board and leave a trail. */
export default function KnightPath() {
  const canvas = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext('2d');
    if (!el || !ctx) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let [columns, rows] = [0, 0];
    const fit = () => {
      const ratio = Math.min(devicePixelRatio, 2);
      [columns, rows] = [Math.ceil(el.clientWidth / SQUARE), Math.ceil(el.clientHeight / SQUARE)];
      [el.width, el.height] = [el.clientWidth * ratio, el.clientHeight * ratio];
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    fit();
    const hop = ([x, y]: number[]) => {
      const moves = STEPS.map(([dx, dy]) => [x + dx, y + dy]).filter(([a, b]) => a >= 0 && b >= 0 && a <= columns && b <= rows);
      return moves[Math.floor(Math.random() * moves.length)] ?? [x, y];
    };
    const paths = Array.from({ length: columns > 16 ? 5 : 3 }, (_, i) => {
      const path = [[Math.floor(Math.random() * columns), Math.floor(Math.random() * rows)]];
      while (path.length < (still ? TRAIL : 10 + i)) path.push(hop(path.at(-1)!));
      return path;
    });
    const draw = (part: number) => {
      ctx.clearRect(0, 0, el.clientWidth, el.clientHeight);
      ctx.strokeStyle = ctx.fillStyle = document.documentElement.classList.contains('dark') ? '#5eead4' : '#1d4ed8';
      ctx.lineWidth = 1.2;
      for (const path of paths) {
        path.forEach((point, i) => {
          ctx.globalAlpha = 0.05 + (i / path.length) * 0.22;
          const [x, y] = point.map((v) => v * SQUARE);
          ctx.beginPath();
          ctx.arc(x, y, 2.2, 0, 7);
          ctx.fill();
          const next = path[i + 1];
          if (!next) return;
          const t = i === path.length - 2 ? part : 1;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + (next[0] * SQUARE - x) * t, y + (next[1] * SQUARE - y) * t);
          ctx.stroke();
        });
      }
    };
    window.addEventListener('resize', fit);
    if (still) {
      draw(1);
      return () => window.removeEventListener('resize', fit);
    }
    let frame = 0;
    let started = performance.now();
    let last = 0;
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      // Thirty pictures a second are plenty for thin lines.
      if (now - last < 32) return;
      if (now - last > 1000) started = now;
      last = now;
      const part = (now - started) / 1000 / SECONDS_PER_MOVE;
      if (part >= 1) {
        started = now;
        for (const path of paths) {
          path.push(hop(path.at(-1)!));
          if (path.length > TRAIL) path.shift();
        }
      }
      draw(Math.min(1, part));
    };
    frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', fit);
    };
  }, []);

  return <canvas ref={canvas} aria-hidden className="absolute inset-0 h-full w-full" />;
}
