"use client";

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useLocale, useTranslations } from "next-intl";
import MarkdownContent from "../content/MarkdownContent";
import TimelinePopup from "./TimelinePopup";
import { eventRange, placeEvents, readableOn } from "./timelineLayout";

export interface TimelineEvent {
  id?: string;
  title: string;
  start: string; // ISO date
  end: string;   // ISO date, empty = still running
  description?: string;
  tags?: string[];
}

interface TimelineProps {
  events: TimelineEvent[];
  tagColors?: Record<string, string | null>;
  /** Fraction, 1 = 100 %. */
  zoom?: number;
  /** Stack events instead of scrolling sideways when the lanes do not fit. */
  fitWidth?: boolean;
}

const MIN_ZOOM = 0.000001;
const MAX_ZOOM = 0.25;
const YEAR_LABEL_THRESHOLD = 0.1;
const COMPACT_THRESHOLD = 0.08;

const PADDING = { top: 40, bottom: 80 };
const AXIS_LEFT = 58;
const LANES_LEFT = 88;
const BAR_WIDTH = 44;
const LABEL_LEFT = 52;
const LABEL_WIDTH = 156;
const MIN_LANE = LABEL_LEFT + LABEL_WIDTH + 4;
const MAX_LANE = 420;

const FALLBACK_COLORS = ["#2563eb", "#16a34a", "#eab308", "#db2777", "#f97316", "#0ea5e9", "#a21caf", "#f43f5e"];

export default function Timeline({ events, tagColors, zoom = 0.00001, fitWidth = false }: TimelineProps) {
  const t = useTranslations("Timeline");
  const locale = useLocale();
  const reduceMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [now] = useState(() => Date.now());
  const [width, setWidth] = useState(0);
  const [labelHeights, setLabelHeights] = useState<number[]>([]);
  const [active, setActive] = useState<{ index: number; anchor: HTMLElement } | null>(null);

  const z = Math.min(Math.max(zoom, MIN_ZOOM), MAX_ZOOM);
  const compact = z <= COMPACT_THRESHOLD;

  const items = useMemo(
    () =>
      events
        .map((event) => ({ event, ...eventRange(event.start, event.end, now) }))
        .filter((item) => !Number.isNaN(item.from))
        .sort((a, b) => a.from - b.from || b.to - a.to),
    [events, now]
  );

  // Labels have a fixed width, so their height does not depend on the lane they end up in.
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const measure = () => {
      setWidth(root.parentElement?.clientWidth ?? root.clientWidth);
      const next = [...root.querySelectorAll<HTMLElement>("[data-label]")].map((el) => el.offsetHeight);
      setLabelHeights((prev) => (prev.length === next.length && prev.every((h, i) => h === next[i]) ? prev : next));
    };
    measure();
    const observer = new ResizeObserver(measure);
    if (root.parentElement) observer.observe(root.parentElement);
    root.querySelectorAll("[data-label]").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [items, compact]);

  if (items.length === 0) {
    return <div className="text-center text-slate-500 dark:text-slate-400">{t("timelineEmpty")}</div>;
  }

  const min = items[0].from;
  const max = Math.max(...items.map((i) => i.to));
  const days = Math.max(1, Math.ceil((max - min) / 86400000));
  const baseHeight = Math.max(760, days * 12 * z);
  const available = width - LANES_LEFT;

  // A taller axis separates neighbours, so it often saves a lane.
  const heights = fitWidth ? [baseHeight, baseHeight * 1.3, baseHeight * 1.7] : [baseHeight];
  let layout = placeEvents(items, labelHeights, heights[0], PADDING);
  let axisHeight = heights[0];
  for (const height of heights.slice(1)) {
    if (layout.lanes * MIN_LANE <= available) break;
    layout = placeEvents(items, labelHeights, height, PADDING);
    axisHeight = height;
  }

  const stacked = width > 0 && (width < 560 || (fitWidth && layout.lanes * MIN_LANE > available));
  const laneWidth = Math.max(MIN_LANE, Math.min(MAX_LANE, available / layout.lanes));

  const formatDate = (time: number) => new Date(time).toLocaleDateString(locale, { month: "short", year: "numeric" });
  const formatRange = (item: (typeof items)[number]) => {
    const from = formatDate(item.from);
    if (item.open) return t("since", { date: from });
    const to = formatDate(item.to);
    return from === to ? from : `${from} – ${to}`;
  };
  const colorOf = (event: TimelineEvent, index: number) =>
    event.tags?.map((tag) => tagColors?.[tag]).find(Boolean) ?? FALLBACK_COLORS[index % FALLBACK_COLORS.length];

  const ticks: { time: number; label: string }[] = [];
  const cursor = new Date(min);
  const yearly = z <= YEAR_LABEL_THRESHOLD;
  const next = yearly
    ? new Date(cursor.getFullYear() + 1, 0, 1)
    : new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1);
  while (next.getTime() <= max) {
    ticks.push({ time: next.getTime(), label: yearly ? `${next.getFullYear()}` : formatDate(next.getTime()) });
    if (yearly) next.setFullYear(next.getFullYear() + 1);
    else next.setMonth(next.getMonth() + 1);
  }

  return (
    <div
      ref={rootRef}
      className="relative"
      style={stacked ? undefined : { height: layout.height, minWidth: LANES_LEFT + layout.lanes * laneWidth }}
    >
      {!stacked && (
        <>
          <div className="absolute top-0 h-full w-3 -translate-x-1/2 rounded-full bg-slate-300 dark:bg-slate-700" style={{ left: AXIS_LEFT }} />
          {ticks.map((tick) => {
            const top = PADDING.top + ((tick.time - min) / Math.max(1, max - min)) * (axisHeight - PADDING.top - PADDING.bottom);
            return (
              <div key={tick.time} className="absolute left-0 flex -translate-y-1/2 items-center" style={{ top, width: AXIS_LEFT + 10 }}>
                <span className="flex-1 pr-2 text-right text-xs leading-tight text-slate-600 dark:text-slate-300">{tick.label}</span>
                <span className="h-0.5 w-5 bg-slate-500 dark:bg-slate-400" />
              </div>
            );
          })}
        </>
      )}

      {items.map((item, index) => {
        const { event } = item;
        const color = colorOf(event, index);
        const place = layout.items[index];
        const key = event.id ?? `${event.title}-${event.start}`;
        const popupId = `timeline-popup-${index}`;
        const open = (e: { currentTarget: HTMLElement }) =>
          setActive({ index, anchor: e.currentTarget.querySelector<HTMLElement>("[data-label]") ?? e.currentTarget });
        const close = () => setActive((prev) => (prev?.index === index ? null : prev));

        return (
          <motion.div
            key={key}
            initial={reduceMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: Math.min(index * 0.06, 0.6) }}
            tabIndex={compact ? 0 : undefined}
            aria-describedby={active?.index === index ? popupId : undefined}
            onMouseEnter={compact ? open : undefined}
            onMouseLeave={close}
            onFocus={compact ? open : undefined}
            onBlur={close}
            onClick={compact ? open : undefined}
            className={`rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${stacked ? "relative mb-4 flex min-h-16 gap-4" : "absolute"}`}
            style={stacked ? undefined : { left: LANES_LEFT + place.lane * laneWidth, top: place.top, width: LABEL_LEFT + LABEL_WIDTH, height: place.height }}
          >
            <div className="relative h-full shrink-0 rounded-full shadow" style={{ background: color, width: stacked ? 20 : BAR_WIDTH, height: stacked ? "auto" : "100%" }}>
              <span aria-hidden className="absolute left-1/2 top-0.5 h-4 w-4 -translate-x-1/2 rounded-full border-2 border-white dark:border-slate-950" style={{ background: color }} />
            </div>
            <div data-label className={stacked ? "min-w-0 flex-1 py-1" : "absolute top-0"} style={stacked ? undefined : { left: LABEL_LEFT, width: LABEL_WIDTH }}>
              <div
                className="hyphens-auto break-words text-base font-bold leading-snug text-[var(--tl-light)] dark:text-[var(--tl-dark)]"
                style={{ "--tl-light": readableOn(color, "#f8fafc"), "--tl-dark": readableOn(color, "#0f172a") } as React.CSSProperties}
              >
                {event.title}
              </div>
              <div className="text-sm text-slate-600 dark:text-slate-300">{formatRange(item)}</div>
              {!compact && event.description?.trim() ? <MarkdownContent content={event.description} className="text-sm" pClassName="text-sm text-slate-700 dark:text-slate-300" /> : null}
            </div>
            {compact && active?.index === index && (
              <TimelinePopup id={popupId} anchor={active.anchor} event={event} dates={formatRange(item)} color={color} tagColors={tagColors} />
            )}
          </motion.div>
        );
      })}
    </div>
  );
}
