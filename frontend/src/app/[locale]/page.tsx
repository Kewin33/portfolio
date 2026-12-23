import Image from 'next/image';
import { ArrowRight, ChevronDown, Download } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import AccountControls from '@/components/core/auth/AccountControls';
import ContactLinks from '@/components/home/ContactLinks';
import TypedRoles from '@/components/home/TypedRoles';
import { ProjectFeature } from '@/components/projects/ProjectCard';
import Reveal from '@/components/ui/Reveal';
import { getProjects, type Locale } from '@/lib/content';
import { CV_FILES } from '@/lib/cv';

const FACTS = ['thesis', 'scholarship', 'maths', 'chess'] as const;
const HEADING = 'text-4xl font-bold leading-tight text-blue-700 dark:text-teal-200 md:text-[42px]';
const BUTTON = 'inline-flex min-h-12 items-center gap-2 rounded-xl px-6 text-lg font-medium transition-all duration-300 hover:-translate-y-0.5';

/** The first page: hello, about, three projects. Everything else starts at /home. */
export default async function HeroPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('Home');
  const projects = (await getProjects()).filter((p) => p.section === 'main').slice(0, 3);

  return (
    <>
      <section className="relative flex min-h-dvh items-center overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50 to-blue-100 px-6 pb-24 pt-20 dark:from-teal-950 dark:via-slate-900 dark:to-teal-900 md:px-12">
        <div aria-hidden className="absolute inset-0 opacity-35 [background-image:radial-gradient(circle_at_1px_1px,rgba(15,23,42,0.25)_1px,transparent_0)] [background-size:32px_32px] dark:opacity-20 dark:[background-image:radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.4)_1px,transparent_0)]" />
        <div className="absolute right-3 top-3 z-10 sm:right-6"><AccountControls /></div>
        <div className="relative mx-auto grid w-full max-w-6xl items-center gap-x-16 gap-y-10 lg:grid-cols-[1fr_340px]">
          <div className="w-48 rotate-2 overflow-hidden rounded-[2.4rem] border-4 border-blue-200 shadow-2xl shadow-slate-400/40 transition-transform duration-500 hover:rotate-0 dark:border-teal-200/90 dark:shadow-black/40 sm:w-60 lg:order-2 lg:w-full lg:rounded-[2.8rem]">
            <Image src="/img/alex.webp" alt={t('photoAlt')} width={800} height={800} sizes="(min-width: 1024px) 340px, 240px" priority className="h-auto w-full" />
          </div>
          <div>
            <p className="text-xl text-blue-700 dark:text-teal-200 md:text-2xl">{t('hello')}</p>
            <h1 className="mt-3 text-5xl font-extrabold tracking-tight sm:text-6xl md:text-7xl">Alexander Chen.</h1>
            <p className="mt-5 text-2xl md:text-3xl">{t('rolePrefix')} <TypedRoles roles={t('roles').split(', ')} /></p>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-700 dark:text-slate-200 md:text-xl">{t('lead')}</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/home" className={`${BUTTON} bg-blue-600 text-white hover:bg-blue-700 hover:shadow-lg`}>{t('discover')} <ArrowRight size={20} /></Link>
              <a href={`/cv/${CV_FILES[locale]}`} className={`${BUTTON} border border-blue-700/40 text-blue-800 hover:bg-white dark:border-teal-200/40 dark:text-teal-100 dark:hover:bg-teal-900`}><Download size={18} />{t('toCv')}</a>
              <ContactLinks />
            </div>
          </div>
        </div>
        <a href="#about" aria-label={t('toAbout')} className="absolute bottom-5 left-1/2 flex h-12 w-12 -translate-x-1/2 items-center justify-center text-blue-700 transition-colors hover:text-slate-900 dark:text-teal-200 dark:hover:text-white"><ChevronDown size={34} /></a>
      </section>

      <section id="about" className="bg-gradient-to-b from-slate-100 via-white to-blue-50 px-6 py-20 dark:from-slate-950 dark:via-slate-900 dark:to-teal-950 md:px-12 md:py-24">
        <div className="mx-auto grid max-w-6xl gap-x-20 gap-y-10 lg:grid-cols-[1.5fr_1fr]">
          <Reveal>
            <h2 className={HEADING}>{t('aboutTitle')}</h2>
            <div className="mt-6 space-y-4 text-lg leading-relaxed text-slate-700 dark:text-slate-200 md:text-xl">
              <p>{t('about1')}</p>
              <p>{t('about2')}</p>
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <ul aria-label={t('factsLabel')} className="divide-y divide-slate-300 dark:divide-slate-700 lg:mt-16">
              {FACTS.map((fact) => <li key={fact} className="py-3.5 text-lg font-semibold">{t(`facts.${fact}`)}</li>)}
            </ul>
          </Reveal>
        </div>
      </section>

      <section id="projects" className="bg-gradient-to-b from-blue-50 via-slate-100 to-slate-200 px-6 py-20 dark:from-teal-950 dark:via-teal-900 dark:to-slate-950 md:px-12 md:py-24">
        <div className="mx-auto max-w-6xl">
          <Reveal><h2 className={HEADING}>{t('projectsTitle')}</h2></Reveal>
          <div className="mt-12 space-y-16 md:space-y-20">{projects.map((p, i) => <ProjectFeature key={p.id} project={p} index={i} />)}</div>
          <div className="mt-16 flex flex-wrap gap-3">
            <Link href="/projects" className={`${BUTTON} bg-blue-600 text-white hover:bg-blue-700`}>{t('allProjects')} <ArrowRight size={20} /></Link>
            <Link href="/home" className={`${BUTTON} border border-blue-700/40 text-blue-800 hover:bg-white dark:border-teal-200/40 dark:text-teal-100 dark:hover:bg-teal-900`}>{t('discover')}</Link>
          </div>
        </div>
      </section>
    </>
  );
}
