import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import HomeBoard from '@/components/board3d/HomeBoard';
import type { Locale } from '@/lib/content';
import { pageMetadata } from '@/lib/metadata';

type Props = { params: Promise<{ locale: Locale }> };

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => pageMetadata((await params).locale, '/home');

export default async function HomePage({ params }: Props) {
  setRequestLocale((await params).locale);
  return <HomeBoard />;
}
