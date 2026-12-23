"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import MarkdownContent from "../content/MarkdownContent";
import Tag from "./Tag";
import type { TimelineEvent } from "./Timeline";

type Props = {
  id: string;
  anchor: HTMLElement;
  event: TimelineEvent;
  dates: string;
  color: string;
  tagColors?: Record<string, string | null>;
};

const MARGIN = 12;

export default function TimelinePopup({ id, anchor, event, dates, color, tagColors }: Props) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);

  useLayoutEffect(() => {
    const update = () => {
      const popup = ref.current;
      if (!popup) return;
      const a = anchor.getBoundingClientRect();
      const { offsetWidth: w, offsetHeight: h } = popup;
      let left = a.right + MARGIN;
      let top = a.top + a.height / 2 - h / 2;
      if (left + w + MARGIN > window.innerWidth) left = a.left - w - MARGIN;
      if (left < MARGIN) {
        // No room beside the title: go below it, or above if that does not fit.
        left = Math.max(MARGIN, Math.min(a.left, window.innerWidth - w - MARGIN));
        top = a.bottom + MARGIN + h > window.innerHeight ? a.top - h - MARGIN : a.bottom + MARGIN;
      }
      top = Math.max(MARGIN, Math.min(top, window.innerHeight - h - MARGIN));
      setPos({ left, top });
    };
    update();
    window.addEventListener("scroll", update, true);
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);
    };
  }, [anchor, event]);

  return createPortal(
    <div
      ref={ref}
      id={id}
      role="tooltip"
      className="pointer-events-none fixed z-[9999] max-h-[70vh] w-72 max-w-[calc(100vw-24px)] overflow-hidden rounded-xl border border-slate-200 bg-white p-4 text-slate-900 shadow-xl dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
      style={{ left: pos?.left ?? 0, top: pos?.top ?? 0, visibility: pos ? "visible" : "hidden" }}
    >
      <div className="flex items-start gap-2 font-semibold">
        <span aria-hidden className="mt-1.5 h-3 w-3 shrink-0 rounded-full" style={{ background: color }} />
        {event.title}
      </div>
      <div className="mt-1 text-sm text-slate-600 dark:text-slate-300">{dates}</div>
      {event.description?.trim() ? <MarkdownContent content={event.description} pClassName="text-sm text-slate-700 dark:text-slate-200" className="mt-2 text-sm" /> : null}
      {event.tags?.length ? (
        <div className="mt-3 flex flex-wrap gap-1">
          {event.tags.map((tag) => <Tag key={tag} name={tag} color={tagColors?.[tag]} />)}
        </div>
      ) : null}
    </div>,
    document.body
  );
}
