import Image from 'next/image';
import { ArrowRight, Download } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import AccountControls from '@/components/core/auth/AccountControls';
import ContactLinks from '@/components/home/ContactLinks';
import KnightPath from '@/components/home/KnightPath';
import TypedRoles from '@/components/home/TypedRoles';
import Kiwin from '@/components/kiwin/Kiwin';
import { getProjects, projectText, type Locale } from '@/lib/content';
import { CV_FILES } from '@/lib/cv';

const FACTS = ['thesis', 'scholarship', 'maths'] as const;

/** The first page: who Alex is, in one screen. Everything else starts at /home. */
export default async function HeroPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('Home');
  const footer = await getTranslations('Footer');
  const projects = (await getProjects()).filter((p) => p.section === 'main').slice(0, 3);
  const button = 'inline-flex min-h-12 items-center gap-2 rounded-xl px-6 text-lg font-medium transition-all duration-300 hover:-translate-y-0.5';

  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50 to-blue-100 px-6 dark:from-teal-950 dark:via-slate-900 dark:to-teal-900 md:px-12">
      <KnightPath />
      <div className="relative z-10 flex justify-end pt-3"><AccountControls /></div>
      <div className="relative mx-auto grid w-full max-w-6xl flex-1 items-center gap-x-16 gap-y-8 py-6 lg:grid-cols-[1fr_340px]">
        <div className="mx-auto w-44 rotate-3 overflow-hidden rounded-[2rem] border-4 border-blue-300 shadow-2xl shadow-blue-900/20 transition-transform duration-500 hover:rotate-0 dark:border-teal-300 dark:shadow-black/40 sm:w-56 lg:order-2 lg:w-full lg:rounded-[3rem]">
          <Image src="/img/alex.webp" alt={t('photoAlt')} width={800} height={800} sizes="(min-width: 1024px) 340px, 224px" priority className="h-auto w-full" />
        </div>
        <div>
          <p className="text-xl text-blue-700 dark:text-teal-200 md:text-2xl">{t('hello')}</p>
          <h1 className="mt-2 text-5xl font-extrabold tracking-tight sm:text-6xl xl:text-7xl">Alexander Chen.</h1>
          <p className="mt-4 text-2xl md:text-3xl">{t('rolePrefix')} <TypedRoles roles={t('roles').split(', ')} /></p>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-700 dark:text-slate-200 md:text-xl">{t('lead')}</p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link href="/home" className={`${button} bg-blue-600 text-white hover:bg-blue-700 hover:shadow-lg`}><Kiwin className="-my-2 h-9 w-9" />{t('discover')} <ArrowRight size={20} /></Link>
            <a href={`/cv/${CV_FILES[locale]}`} className={`${button} border border-blue-700/40 text-blue-800 hover:bg-white dark:border-teal-200/40 dark:text-teal-100 dark:hover:bg-teal-900`}><Download size={18} />{t('toCv')}</a>
            <ContactLinks />
          </div>
          <ul aria-label={t('factsLabel')} className="mt-7 flex flex-wrap gap-x-6 gap-y-1 text-slate-700 dark:text-slate-200">
            {FACTS.map((fact) => <li key={fact} className="font-semibold">{t(`facts.${fact}`)}</li>)}
          </ul>
        </div>
      </div>
      <ul className="relative mx-auto grid w-full max-w-6xl gap-x-10 border-t border-blue-900/15 dark:border-teal-200/20 md:grid-cols-3">
        {projects.map((p) => {
          const text = projectText(p, locale);
          return (
            <li key={p.id}>
              <Link href={`/projects/${p.slug}`} className="group block py-4">
                <span className="flex items-center gap-2 text-lg font-semibold transition-colors group-hover:text-blue-700 dark:group-hover:text-teal-200">{text.title}<ArrowRight size={16} className="transition-transform group-hover:translate-x-1" /></span>
                <span className="block text-slate-600 dark:text-slate-300">{text.summary}</span>
              </Link>
            </li>
          );
        })}
      </ul>
      <p className="relative mx-auto flex w-full max-w-6xl gap-6 pb-20 text-sm text-slate-600 dark:text-slate-300 sm:pb-3">
        <Link href="/impressum" className="inline-flex min-h-11 items-center hover:underline">{footer('imprint')}</Link>
        <Link href="/datenschutz" className="inline-flex min-h-11 items-center hover:underline">{footer('privacy')}</Link>
      </p>
    </div>
  );
}
