import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import HubBoard from '@/components/board/HubBoard';
import PageLayout from '@/components/core/layout/PageLayout';
import type { Locale } from '@/lib/content';
import { pageMetadata } from '@/lib/metadata';

type Props = { params: Promise<{ locale: Locale }> };

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => pageMetadata((await params).locale, '/chess/kjem');

export default async function ChessCampPage({ params }: Props) {
  setRequestLocale((await params).locale);
  const t = await getTranslations('Hubs');
  return (
    <PageLayout title={t('campTitle')} subtitle={t('campText')}>
      <HubBoard places={{ '/chess/kjem/bingo-generator': ['b', 'c5'], '/chess/kjem/umfrage': ['r', 'f3'], '/chess/kjem/slideshowmaker': ['n', 'e7'] }} />
    </PageLayout>
  );
}
