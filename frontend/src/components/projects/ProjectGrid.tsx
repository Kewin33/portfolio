"use client";

import { useLocale, useTranslations } from 'next-intl';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { useUser } from '@/hooks/auth/useUser';
import { hasAccess } from '@/lib/access';
import { PROJECTS } from '@/modules';

export default function ProjectGrid() {
  const locale = useLocale() as 'de' | 'en';
  const t = useTranslations('Projects');
  const { user } = useUser();
  const still = useReducedMotion();
  const visible = PROJECTS.filter((p) => hasAccess(user?.role, p.status === 'draft' ? 'admin' : p.access));

  return (
    <ul className="grid gap-6 md:grid-cols-2">
      {visible.map((project, i) => (
        <motion.li
          key={project.slug}
          initial={still ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, delay: i * 0.06, ease: 'easeOut' }}
        >
          <Link
            href={`/projects/${project.slug}`}
            className="group flex h-full min-h-56 flex-col justify-between gap-8 rounded-3xl bg-gradient-to-br from-white to-blue-50 p-7 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:from-slate-900 dark:to-teal-950"
          >
            <span>
              <span className="block text-2xl font-bold text-slate-900 transition-colors group-hover:text-blue-700 dark:text-white dark:group-hover:text-teal-200">
                {project.title[locale]}
              </span>
              <span className="mt-3 block text-lg leading-relaxed text-slate-700 dark:text-slate-200">{project.summary[locale]}</span>
            </span>
            <span className="flex items-center gap-2 font-medium text-blue-700 dark:text-teal-200">
              {t(project.status === 'draft' ? 'draft' : project.kind === 'link' ? 'read' : 'try')}
              <ArrowRight size={18} className="transition-transform duration-300 group-hover:translate-x-1" />
            </span>
          </Link>
        </motion.li>
      ))}
    </ul>
  );
}
