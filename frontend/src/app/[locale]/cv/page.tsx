import { Fragment } from 'react';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import CvPrint from '@/components/cv/CvPrint';
import CvViews from '@/components/cv/CvViews';
import PageLayout from '@/components/core/layout/PageLayout';
import { getCv, type Locale } from '@/lib/content';
import { cvSheet } from '@/lib/cvSheet';
import { pageMetadata } from '@/lib/metadata';

type Props = { params: Promise<{ locale: Locale }> };

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => pageMetadata((await params).locale, '/cv');

export default async function CvPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('CV');
  const sheet = await cvSheet(locale);
  return (
    <>
      <div className="cv-screen">
        <PageLayout title={t('title')} subtitle={t('subtitle')}>
          <CvViews cv={await getCv()} />
          <section className="grid gap-x-12 gap-y-4 border-t border-slate-200 pt-12 dark:border-slate-700 lg:grid-cols-[14rem_1fr]">
            <h2 className="text-2xl font-bold text-blue-700 dark:text-teal-200">{sheet.skillsTitle}</h2>
            <dl className="grid gap-x-8 gap-y-1 sm:grid-cols-[11rem_1fr] sm:gap-y-4">
              {sheet.skills.map(({ label, text }) => (
                <Fragment key={label}>
                  <dt className="font-semibold">{label}</dt>
                  <dd className="mb-3 text-slate-700 dark:text-slate-200 sm:mb-0">{text}</dd>
                </Fragment>
              ))}
            </dl>
          </section>
        </PageLayout>
      </div>
      <CvPrint sheet={sheet} />
    </>
  );
}
