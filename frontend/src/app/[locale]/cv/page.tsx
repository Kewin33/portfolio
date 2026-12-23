import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import CvViews from '@/components/cv/CvViews';
import PageLayout from '@/components/core/layout/PageLayout';
import { getCv, type Locale } from '@/lib/content';
import { pageMetadata } from '@/lib/metadata';

type Props = { params: Promise<{ locale: Locale }> };

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => pageMetadata((await params).locale, '/cv');

export default async function CvPage({ params }: Props) {
  setRequestLocale((await params).locale);
  const t = await getTranslations('CV');
  return (
    <PageLayout title={t('title')} subtitle={t('subtitle')}>
      <CvViews cv={await getCv()} />
    </PageLayout>
  );
}
