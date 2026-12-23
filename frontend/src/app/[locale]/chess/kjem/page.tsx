"use client";

import PageLayout from '@/components/core/layout/PageLayout';
import CollectionGrid from '@/components/content/CollectionGrid';
import { useTranslations } from 'next-intl';
import { Grid2x2, Puzzle, SlidersHorizontal } from 'lucide-react';


export default function ChessKjemPage() {
  const t = useTranslations('ChessFreizeit');

  const apps = [
    {
      id: 'survey-tool',
      title: t('items.surveyTitle'),
      description: t('items.surveyDesc'),
      badgeIcon: <Puzzle></Puzzle>,
      href: '/chess/kjem/umfrage'
    },
    {
      id: 'bingo-generator',
      title: t('items.bingoTitle'),
      description: t('items.bingoDesc'),
      badgeIcon: <Grid2x2></Grid2x2>,
      href: '/chess/kjem/bingo-generator'
    },
    {
      id: 'slideshow-maker',
      title: t('items.slideshowTitle'),
      description: t('items.slideshowDesc'),
      badgeIcon: <SlidersHorizontal></SlidersHorizontal>,
      href: '/chess/kjem/slideshowmaker'
    }
  ];

  return (
    <PageLayout title={t('title')} subtitle={t('subtitle')}>
      <section>
        <h2 className="text-xl font-semibold mb-4">{t('collectionTitle')}</h2>
        <CollectionGrid items={apps} columns={6} variant='dense'/>
      </section>
    </PageLayout>
  );
}
