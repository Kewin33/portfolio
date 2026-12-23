import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import MarkdownContent from '@/components/content/MarkdownContent';
import PageLayout from '@/components/core/layout/PageLayout';
import { LEGAL } from '@/content/legal';
import type { Locale } from '@/lib/content';

type Props = { params: Promise<{ locale: Locale }> };

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => ({ title: LEGAL.datenschutz[(await params).locale].title });

export default async function LegalPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const { title, text } = LEGAL.datenschutz[locale];
  return <PageLayout title={title}><div className="mx-auto max-w-3xl"><MarkdownContent content={text} /></div></PageLayout>;
}
