import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import PageList from '@/components/content/PageList';
import PageLayout from '@/components/core/layout/PageLayout';
import EncryptTeaser from '@/components/home/EncryptTeaser';
import type { Locale } from '@/lib/content';
import { pageMetadata } from '@/lib/metadata';

type Props = { params: Promise<{ locale: Locale }> };

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => pageMetadata((await params).locale, '/play');

/** Projects tell what was built. This page is for using things. */
export default async function PlayPage({ params }: Props) {
  setRequestLocale((await params).locale);
  const t = await getTranslations('Play');
  return (
    <PageLayout title={t('title')} subtitle={t('text')}>
      <PageList below="/play" />
      <EncryptTeaser />
    </PageLayout>
  );
}
