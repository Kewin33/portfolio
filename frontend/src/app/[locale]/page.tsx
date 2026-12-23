import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import About from '@/components/home/About';
import EncryptTeaser from '@/components/home/EncryptTeaser';
import Hero from '@/components/home/Hero';
import MateTeaser from '@/components/home/MateTeaser';
import Section from '@/components/home/Section';
import Tools from '@/components/home/Tools';
import { ProjectCard, ProjectFeature } from '@/components/projects/ProjectCard';
import { getProjects, type Locale } from '@/lib/content';

const FACTS = ['thesis', 'scholarship', 'maths', 'chess'] as const;

export default async function HomePage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('Home');
  const projects = await getProjects();
  const main = projects.filter((p) => p.section === 'main');
  const other = projects.filter((p) => p.section === 'other');

  return (
    <>
      <Hero />
      <section aria-label={t('factsLabel')} className="border-y border-slate-200 bg-white px-6 dark:border-slate-800 dark:bg-slate-900 md:px-10">
        <ul className="mx-auto grid max-w-7xl gap-x-10 py-6 sm:grid-cols-2 lg:grid-cols-4">
          {FACTS.map((fact) => (
            <li key={fact}>
              <Link href="/cv" className="group block py-4">
                <span className="block text-lg font-semibold transition-colors group-hover:text-blue-700 dark:group-hover:text-teal-200">{t(`facts.${fact}.title`)}</span>
                <span className="mt-1 block text-slate-600 dark:text-slate-300">{t(`facts.${fact}.text`)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <Section id="projects" title={t('projectsTitle')} text={t('projectsText')} tone="soft">
        <div className="space-y-16 md:space-y-24">{main.map((p, i) => <ProjectFeature key={p.id} project={p} index={i} />)}</div>
        <h3 className="mb-8 mt-24 text-3xl font-bold text-blue-700 dark:text-teal-200">{t('moreProjects')}</h3>
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">{other.map((p, i) => <ProjectCard key={p.id} project={p} index={i} />)}</div>
      </Section>
      <EncryptTeaser />
      <Section id="tools" title={t('toolsTitle')} text={t('toolsText')} tone="calm">
        <Tools />
      </Section>
      <Section id="mate" title={t('mateTitle')} text={t('mateText')}>
        <MateTeaser />
      </Section>
      <About />
    </>
  );
}
