"use client";

import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { useGame } from '@/lib/game/store';
import { useDark } from '@/lib/theme';
import { signClass, SignLabel, type ViewProps } from './HomeBoard';
import { BoardScene } from './scene';

/** The board in 3D. The signs are ordinary buttons that follow their pieces. */
export default function SpaceView(props: ViewProps) {
  const dark = useDark();
  // Other colours are another scene. The game itself lives elsewhere and goes on.
  return <Space key={String(dark)} dark={dark} {...props} />;
}

function Space({ dark, signs, targets, onPick, onDrop }: ViewProps & { dark: boolean }) {
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const layer = useRef<HTMLDivElement | null>(null);
  const scene = useRef<BoardScene | null>(null);
  const { positions, index } = useGame();
  const position = positions[index];
  const shown = useRef(-1);
  const [settled, setSettled] = useState(false);

  const pick = useEffectEvent(onPick);
  const drop = useEffectEvent(onDrop);
  const frame = useEffectEvent(() => {
    const el = layer.current;
    if (!el) return;
    const width = el.clientWidth;
    // Read everything first, then write: that keeps the browser from measuring again and again.
    const labels = [...el.querySelectorAll<HTMLElement>('[data-square]')].flatMap((label) => {
      const point = scene.current?.above(label.dataset.square!);
      return point ? [{ label, w: label.offsetWidth + 6, h: label.offsetHeight + 5, ...point }] : [];
    });
    const placed: { left: number; right: number; top: number; bottom: number }[] = [];
    // The nearest pieces choose first, the others move up until nothing is covered.
    labels.sort((a, b) => b.y - a.y).forEach(({ label, w, h, x, y }) => {
      const center = Math.min(Math.max(x, w / 2 + 2), width - w / 2 - 2);
      const box = { left: center - w / 2, right: center + w / 2, top: y - h, bottom: y };
      for (let tries = 0; tries < 8; tries++) {
        const other = placed.find((p) => p.left < box.right && p.right > box.left && p.top < box.bottom && p.bottom > box.top);
        if (!other) break;
        box.bottom = other.top;
        box.top = box.bottom - h;
      }
      placed.push(box);
      label.style.transform = `translate(${center}px, ${box.bottom}px) translate(-50%, -100%)`;
      label.style.setProperty('--stem', `${Math.max(0, y - box.bottom)}px`);
    });
  });

  useEffect(() => {
    const el = canvas.current!;
    const board = new BoardScene(el, { pick: (s) => pick(s), drop: (a, b) => drop(a, b), frame: () => frame() }, dark);
    scene.current = board;
    const observer = new ResizeObserver(() => board.resize(el.parentElement!.clientWidth, el.parentElement!.clientHeight));
    observer.observe(el.parentElement!);
    return () => {
      observer.disconnect();
      board.dispose();
      scene.current = null;
      shown.current = -1;
    };
  }, [dark]);

  useEffect(() => {
    // Only a step forward is played, everything else appears at once.
    const forward = shown.current >= 0 && index === shown.current + 1;
    if (index === 0) scene.current?.lookFromFront();
    shown.current = index;
    let current = true;
    if (forward) queueMicrotask(() => setSettled(false));
    void scene.current?.show(position, forward).then((done) => done && current && setSettled(true));
    return () => {
      current = false;
    };
  }, [position, index]);

  useEffect(() => scene.current?.setMarks(targets), [targets]);

  return (
    <div className="absolute inset-0">
      <canvas ref={canvas} aria-hidden className="block h-full w-full touch-none" />
      <div ref={layer} className={`pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-300 ${settled ? '' : 'opacity-0'}`}>
        {Object.entries(signs).map(([square, sign]) => (
          <button key={square} type="button" data-square={square} title={sign.hint} disabled={!settled} onClick={() => onPick(square)} className={`board-sign pointer-events-auto absolute left-0 top-0 min-h-10 sm:min-h-0 ${signClass(sign)}`}>
            <SignLabel sign={sign} />
          </button>
        ))}
      </div>
    </div>
  );
}
