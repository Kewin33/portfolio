export type Placed = { top: number; height: number; lane: number };

const DAY = 24 * 60 * 60 * 1000;

/** Empty or invalid end dates mean "still running". */
export function eventRange(start: string, end: string | undefined, now: number) {
  const from = new Date(start).getTime();
  const parsed = end ? new Date(end).getTime() : NaN;
  const to = Number.isNaN(parsed) ? Math.max(from, now) : parsed;
  return { from, to: Math.max(from, to), open: Number.isNaN(parsed) };
}

/**
 * Puts every event in the first lane with enough free room in pixels.
 * Room counts the label too, so short events never cover each other's title.
 */
export function placeEvents(
  ranges: { from: number; to: number }[],
  labelHeights: number[],
  axisHeight: number,
  padding: { top: number; bottom: number },
  gap = 14
): { items: Placed[]; lanes: number; height: number } {
  const min = Math.min(...ranges.map((r) => r.from));
  const max = Math.max(...ranges.map((r) => r.to));
  const span = Math.max(DAY, max - min);
  const drawable = axisHeight - padding.top - padding.bottom;
  const laneEnds: number[] = [];
  let bottom = 0;

  const items = ranges.map((range, i) => {
    const top = padding.top + ((range.from - min) / span) * drawable;
    const height = Math.max(24, ((range.to - range.from) / span) * drawable);
    const occupied = top + Math.max(height, labelHeights[i] ?? 48);
    let lane = laneEnds.findIndex((end) => end + gap <= top);
    if (lane === -1) lane = laneEnds.push(0) - 1;
    laneEnds[lane] = occupied;
    bottom = Math.max(bottom, occupied);
    return { top, height, lane };
  });

  return { items, lanes: laneEnds.length, height: Math.max(axisHeight, bottom + padding.bottom) };
}

type Rgb = [number, number, number];

function toRgb(hex: string): Rgb | null {
  const match = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!match) return null;
  const n = parseInt(match[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function luminance(rgb: Rgb) {
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: Rgb, b: Rgb) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Keeps the hue of a tag color but shifts it until text is readable on the background. */
export function readableOn(color: string, background: string): string {
  const rgb = toRgb(color);
  const bg = toRgb(background);
  if (!rgb || !bg) return color;
  const target: Rgb = luminance(bg) > 0.4 ? [0, 0, 0] : [255, 255, 255];
  for (let mix = 0; mix <= 1; mix += 0.05) {
    const next = rgb.map((v, i) => Math.round(v + (target[i] - v) * mix)) as Rgb;
    if (contrast(next, bg) >= 4.6) return `rgb(${next.join(', ')})`;
  }
  return `rgb(${target.join(', ')})`;
}

/** Black or white, whichever is easier to read on a tag color. */
export function textOn(color: string): string {
  const rgb = toRgb(color);
  if (!rgb) return '#000';
  return contrast([0, 0, 0], rgb) >= contrast([255, 255, 255], rgb) ? '#000' : '#fff';
}
