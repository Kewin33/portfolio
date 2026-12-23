import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import Image from 'next/image';
import ContactLinks from '@/components/home/ContactLinks';
import PageLayout from '@/components/core/layout/PageLayout';
import type { Locale } from '@/lib/content';
import { pageMetadata } from '@/lib/metadata';

type Props = { params: Promise<{ locale: Locale }> };

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => pageMetadata((await params).locale, '/about');

export default async function AboutPage({ params }: Props) {
  setRequestLocale((await params).locale);
  const t = await getTranslations('Home');
  return (
    <PageLayout title={t('aboutTitle')}>
      <div className="mx-auto grid max-w-5xl items-center gap-12 md:grid-cols-[1fr_300px] lg:gap-20">
        <div className="space-y-5 text-lg leading-relaxed text-slate-700 dark:text-slate-200 md:text-xl">
          {(['about1', 'about2', 'about3'] as const).map((key) => <p key={key}>{t(key)}</p>)}
          <ContactLinks />
        </div>
        <div className="mx-auto w-[240px] rotate-2 overflow-hidden rounded-[2.4rem] border-4 border-blue-200 shadow-2xl shadow-slate-400/50 transition-transform duration-500 hover:rotate-0 dark:border-teal-200/90 dark:shadow-black/40 md:w-full">
          <Image src="/img/alex.webp" alt={t('photoAlt')} width={800} height={800} sizes="300px" priority className="h-auto w-full" />
        </div>
      </div>
    </PageLayout>
  );
}
