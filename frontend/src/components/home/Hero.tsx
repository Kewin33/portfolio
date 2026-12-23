"use client";

import { ArrowRight, Github, Linkedin, Mail } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import HubBoard from '@/components/board/HubBoard';
import TypedRoles from './TypedRoles';

const CONTACT = [
  ['https://github.com/kewin33', 'GitHub', Github],
  ['https://www.linkedin.com/in/alexander-chen-021562372/', 'LinkedIn', Linkedin],
  ['mailto:qingzhi1002@gmail.com', 'E-Mail', Mail],
] as const;

export default function Hero() {
  const t = useTranslations('Home');
  return (
    <section className="relative flex min-h-[calc(100dvh-3.5rem)] items-center overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50 to-blue-100 px-6 py-12 dark:from-teal-950 dark:via-slate-900 dark:to-teal-900 md:px-10">
      <div aria-hidden className="absolute inset-0 opacity-35 [background-image:radial-gradient(circle_at_1px_1px,rgba(15,23,42,0.25)_1px,transparent_0)] [background-size:32px_32px] dark:opacity-20 dark:[background-image:radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.4)_1px,transparent_0)]" />
      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-14 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
        <div>
          <p className="text-xl text-blue-700 dark:text-teal-200 md:text-2xl">{t('hello')}</p>
          <h1 className="mt-3 text-5xl font-extrabold tracking-tight sm:text-6xl xl:text-7xl">Alexander Chen.</h1>
          <p className="mt-5 text-2xl md:text-3xl">{t('rolePrefix')} <TypedRoles roles={t('roles').split(', ')} /></p>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-700 dark:text-slate-200 md:text-xl">{t('lead')}</p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a href="#projects" className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-blue-600 px-6 text-lg font-medium text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg">
              {t('toProjects')} <ArrowRight size={20} />
            </a>
            <Link href="/cv" className="inline-flex min-h-12 items-center rounded-xl border border-blue-700/40 px-6 text-lg font-medium text-blue-800 transition-all duration-300 hover:-translate-y-0.5 hover:bg-white dark:border-teal-200/40 dark:text-teal-100 dark:hover:bg-teal-900">{t('toCv')}</Link>
            <span className="flex">
              {CONTACT.map(([href, name, Icon]) => (
                <a key={name} href={href} {...(href.startsWith('http') && { target: '_blank', rel: 'noreferrer' })} aria-label={name} className="flex h-12 w-12 items-center justify-center rounded-full text-slate-600 transition-colors hover:text-blue-700 dark:text-teal-100 dark:hover:text-white">
                  <Icon size={26} />
                </a>
              ))}
            </span>
          </div>
        </div>
        <div className="mx-auto w-full max-w-[30rem]">
          <HubBoard list={false} places={{ '/projects': ['q', 'd7'], '/cv': ['k', 'g6'], '/chess': ['n', 'c5'], '/chess/analysis': ['r', 'f4'], '/chess/kjem/bingo-generator': ['b', 'b2'], '/projects/sidequest': ['p', 'e2'] }} />
        </div>
      </div>
    </section>
  );
}
