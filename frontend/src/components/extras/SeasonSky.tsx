"use client";

import { useEffect, useRef } from 'react';
import type { Season } from '@/lib/season';

/** Long enough to enjoy, short enough not to distract from reading. */
const SECONDS = 18;

type Scene = (ctx: CanvasRenderingContext2D, width: number, height: number, time: number, step: number) => void;

function snow(width: number, height: number): Scene {
  const flakes = Array.from({ length: Math.min(90, Math.round(width / 14)) }, () => ({ x: Math.random() * width, y: Math.random() * -height, r: 1.5 + Math.random() * 3, sway: Math.random() * 6 }));
  return (ctx, w, h, time, step) => {
    ctx.fillStyle = document.documentElement.classList.contains('dark') ? '#f1f5f9' : '#93c5fd';
    for (const f of flakes) {
      f.y += (18 + f.r * 16) * step;
      f.x += Math.sin(time + f.sway) * 14 * step;
      if (f.y > h + 5) Object.assign(f, { y: -8, x: Math.random() * w });
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, 7);
      ctx.fill();
    }
  };
}

function fireworks(): Scene {
  const COLORS = ['#f59e0b', '#ec4899', '#38bdf8', '#a3e635', '#f97316'];
  let sparks: { x: number; y: number; vx: number; vy: number; age: number; life: number; color: string }[] = [];
  let next = 0;
  return (ctx, w, h, time, step) => {
    if (time > next) {
      next = time + 0.5 + Math.random() * 0.8;
      const [x, y, color] = [w * (0.08 + Math.random() * 0.84), h * (0.12 + Math.random() * 0.4), COLORS[Math.floor(Math.random() * COLORS.length)]];
      for (let i = 0; i < 46; i++) {
        const angle = (i / 46) * Math.PI * 2;
        const speed = 70 + Math.random() * 130;
        sparks.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, age: 0, life: 1 + Math.random() * 0.7, color });
      }
    }
    sparks = sparks.filter((s) => (s.age += step) < s.life);
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    for (const s of sparks) {
      s.vx *= 1 - 1.4 * step;
      s.vy = s.vy * (1 - 1.4 * step) + 60 * step;
      s.x += s.vx * step;
      s.y += s.vy * step;
      ctx.save();
      ctx.globalAlpha *= 1 - s.age / s.life;
      ctx.strokeStyle = s.color;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x - s.vx * 0.06, s.y - s.vy * 0.06);
      ctx.stroke();
      ctx.restore();
    }
  };
}

/** Snow or fireworks for a few seconds after the page has opened. */
export default function SeasonSky({ season }: { season: NonNullable<Season> }) {
  const canvas = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext('2d');
    if (!el || !ctx || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ratio = Math.min(devicePixelRatio, 2);
    const fit = () => {
      el.width = innerWidth * ratio;
      el.height = innerHeight * ratio;
    };
    fit();
    const draw = season === 'christmas' ? snow(innerWidth, innerHeight) : fireworks();
    let frame = 0;
    let last = 0;
    let time = 0;
    const loop = (now: number) => {
      // After a pause in a hidden tab the picture goes on where it stopped.
      const step = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      time += step;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      if (time > SECONDS) return;
      ctx.globalAlpha = Math.min(1, SECONDS - time) * 0.85;
      draw(ctx, innerWidth, innerHeight, time, step);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    window.addEventListener('resize', fit);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', fit);
    };
  }, [season]);

  return <canvas ref={canvas} className="absolute inset-0 h-full w-full" />;
}
