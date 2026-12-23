import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import MateLoader from '@/components/board/MateLoader';
import PageLayout from '@/components/core/layout/PageLayout';
import type { Locale } from '@/lib/content';
import { pageMetadata } from '@/lib/metadata';

type Props = { params: Promise<{ locale: Locale }> };

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => pageMetadata((await params).locale, '/chess/mate');

export default async function MatePage({ params }: Props) {
  setRequestLocale((await params).locale);
  const t = await getTranslations('Mate');
  return <PageLayout title={t('title')} subtitle={t('text')}><MateLoader /></PageLayout>;
}
