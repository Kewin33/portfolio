import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import HubBoard from '@/components/board/HubBoard';
import PageLayout from '@/components/core/layout/PageLayout';
import type { Locale } from '@/lib/content';
import { pageMetadata } from '@/lib/metadata';

type Props = { params: Promise<{ locale: Locale }> };

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => pageMetadata((await params).locale, '/chess');

export default async function ChessPage({ params }: Props) {
  setRequestLocale((await params).locale);
  const t = await getTranslations('Hubs');
  return (
    <PageLayout title={t('chessTitle')} subtitle={t('chessText')}>
      <HubBoard places={{ '/chess/analysis': ['q', 'd6'], '/chess/puzzles': ['n', 'f3'], '/chess/kjem': ['k', 'b2'] }} />
    </PageLayout>
  );
}
