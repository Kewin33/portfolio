"use client";

import { GripVertical } from "lucide-react";
import { useTranslations } from 'next-intl';
import { toProjectImageSrc } from "@/utils/projectImages";
import type { Project } from "./projectTypes";

export default function AdminProjectRow({
  project,
  apiBase,
  onEdit,
  onDelete,
  onPreview,
  onDragStart,
  onDrop,
  isDragging,
}: {
  project: Project;
  apiBase: string;
  onEdit: () => void;
  onDelete: () => void;
  onPreview: () => void;
  onDragStart: () => void;
  onDrop: () => void;
  isDragging?: boolean;
}) {
  const t = useTranslations('Admin.projects');

  return (
    <div
      draggable
      onDragStart={(e) => {
        e.dataTransfer.effectAllowed = "move";
        onDragStart();
      }}
      onDragOver={(e) => e.preventDefault()}
      onDrop={onDrop}
      className={`flex flex-wrap items-center gap-3 rounded-xl border bg-white p-3 transition dark:border-slate-700 dark:bg-slate-800 ${isDragging ? "border-blue-500 ring-2 ring-blue-300/70 opacity-70" : ""}`}
    >
      <div className="flex h-16 items-center text-slate-600 dark:text-slate-300">
        <GripVertical className="h-5 w-5" />
      </div>
      <button type="button" onClick={onPreview} aria-label={project.title} className="shrink-0 cursor-grab overflow-hidden rounded active:cursor-grabbing">
        {project.image ? (
          <img src={toProjectImageSrc(project.image, apiBase)} alt={project.title} className="h-16 w-16 rounded object-cover transition hover:scale-105" />
        ) : (
          <div className="flex h-16 w-16 items-center justify-center rounded bg-slate-100 text-xs text-slate-600 dark:bg-slate-700 dark:text-slate-300">{t('noImage')}</div>
        )}
      </button>

      <div className="min-w-0 flex-1 basis-56">
        <div className="flex items-center gap-2">
          <div className="font-semibold dark:text-white">{project.title}</div>
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] uppercase tracking-wide text-slate-600 dark:bg-slate-700 dark:text-slate-200">{project.section || "main"}</span>
          <span className="text-[11px] text-slate-600 dark:text-slate-300">#{project.index ?? 0}</span>
        </div>
        <div className="truncate text-sm text-slate-600 dark:text-slate-300">{project.description}</div>
        {project.skills?.length ? <div className="mt-1 text-xs text-slate-600 dark:text-slate-300">{project.skills.join(", ")}</div> : null}
      </div>

      <div className="flex shrink-0 gap-2">
        <button onClick={onEdit} className="min-h-11 rounded-lg bg-slate-100 px-3 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-200 dark:bg-slate-700 dark:text-white dark:hover:bg-slate-600">{t('actions.edit')}</button>
        <button onClick={onDelete} className="min-h-11 rounded-lg px-3 text-sm font-medium text-red-700 transition-colors hover:bg-red-100 dark:text-red-300 dark:hover:bg-red-950">{t('actions.delete')}</button>
      </div>
    </div>
  );
}