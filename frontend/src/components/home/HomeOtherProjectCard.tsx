"use client";

import { useRef } from 'react';
import Image from 'next/image';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { Modal } from '@/components/ui/Modal';
import MarkdownContent from '../content/MarkdownContent';
import type { HomeProject } from './homeTypes';
import { techLabel } from './techLabel';

export default function HomeOtherProjectCard({ project }: { project: HomeProject }) {
  const t = useTranslations('Index');
  const skills = (project.skills || []).slice(0, 6);
  const title = (project.titleKey ? t(project.titleKey) : project.title) || project.id;
  const description = project.descriptionKey ? t(project.descriptionKey) : project.description;
  const cardRef = useRef<HTMLDivElement | null>(null);
  const inView = useInView(cardRef, { amount: 0.25 });
  const still = useReducedMotion();
  const shown = still || inView;

  return (
    <motion.div
      ref={cardRef}
      initial={false}
      animate={shown ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0.35, scale: 0.92, y: 24 }}
      transition={{ duration: shown ? 0.5 : 0.3, ease: 'easeOut' }}
      className="will-change-transform"
    >
      <Modal
        title={title}
        closeLabel={t('close')}
        trigger={
          <button type="button" className="w-full rounded-xl border border-slate-300/70 bg-white/95 p-3 text-left shadow-lg transition duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-teal-100/15 dark:bg-slate-900/80">
            <span className="mb-3 block overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800">
              {project.image ? (
                <img src={project.image} alt="" loading="lazy" className="h-36 w-full object-cover" />
              ) : (
                <span className="flex h-36 items-center justify-center text-slate-600 dark:text-slate-300">{title}</span>
              )}
            </span>
            <span className="flex items-center justify-between gap-3">
              <span className="text-lg font-semibold text-slate-900 dark:text-white">{title}</span>
              <span className="flex flex-wrap justify-end gap-2">
                {skills.map((src) => (
                  <Image key={src} src={src} alt={techLabel(src)} width={20} height={20} className="h-5 w-5 dark:brightness-125 dark:invert" />
                ))}
              </span>
            </span>
          </button>
        }
      >
        {project.image ? <img src={project.image} alt="" className="mb-4 max-h-72 w-full rounded-xl object-cover" /> : null}
        <MarkdownContent content={description} className="text-slate-700 dark:text-slate-200" />
        <div className="mt-5 flex flex-wrap gap-3">
          {project.demo && <a href={project.demo} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center rounded-lg bg-blue-600 px-4 text-white transition-colors hover:bg-blue-700">{t('demo')}</a>}
          {project.github && <a href={project.github} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center rounded-lg border border-slate-300 px-4 text-slate-800 transition-colors hover:bg-slate-100 dark:border-slate-600 dark:text-white dark:hover:bg-slate-800">{t('github')}</a>}
        </div>
        <ul className="mt-5 flex flex-wrap gap-2">
          {skills.map((src) => (
            <li key={src} className="flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-sm dark:bg-slate-800">
              <Image src={src} alt="" width={16} height={16} className="h-4 w-4 dark:brightness-125 dark:invert" />
              {techLabel(src)}
            </li>
          ))}
        </ul>
      </Modal>
    </motion.div>
  );
}
