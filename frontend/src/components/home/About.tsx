import Image from 'next/image';
import { useTranslations } from 'next-intl';
import Reveal from '@/components/ui/Reveal';
import Section from './Section';

export default function About() {
  const t = useTranslations('Home');
  return (
    <Section id="about" title={t('aboutTitle')} tone="calm">
      <div className="grid items-center gap-12 md:grid-cols-[1fr_minmax(200px,300px)] lg:gap-24">
        <Reveal className="space-y-5 text-lg leading-relaxed text-slate-700 dark:text-slate-200 md:text-xl">
          {(['about1', 'about2', 'about3'] as const).map((key) => <p key={key}>{t(key)}</p>)}
        </Reveal>
        <Reveal delay={0.1}>
          <div className="mx-auto w-[220px] rotate-2 overflow-hidden rounded-[2.4rem] border-4 border-blue-200 shadow-2xl shadow-slate-400/50 transition-transform duration-500 hover:rotate-0 dark:border-teal-200/90 dark:shadow-black/40 md:w-full">
            <Image src="/hero-profile.png" alt={t('logoAlt')} width={600} height={900} sizes="300px" className="h-auto w-full" />
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
