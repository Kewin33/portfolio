"use client";

import { Tabs } from 'radix-ui';
import { useTranslations } from 'next-intl';
import PageLayout from '@/components/core/layout/PageLayout';
import AdminCv from './AdminCv';
import AdminProjects from './AdminProjects';
import AdminUsers from './AdminUsers';

const tabClass =
  'min-h-11 rounded-lg bg-slate-100 px-4 text-slate-700 transition-colors hover:bg-slate-200 data-[state=active]:bg-blue-600 data-[state=active]:text-white dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 dark:data-[state=active]:bg-blue-600';

export default function AdminShell() {
  const t = useTranslations('Admin');

  return (
    <PageLayout title={t('title')} subtitle={t('subtitle')}>
    <Tabs.Root defaultValue="projects" className="mx-auto w-full max-w-5xl">
      <Tabs.List aria-label={t('title')} className="mb-8 flex flex-wrap gap-2">
        <Tabs.Trigger value="projects" className={tabClass}>{t('tabs.projects')}</Tabs.Trigger>
        <Tabs.Trigger value="cv" className={tabClass}>{t('tabs.cv')}</Tabs.Trigger>
        <Tabs.Trigger value="users" className={tabClass}>{t('tabs.users')}</Tabs.Trigger>
      </Tabs.List>
      <Tabs.Content value="projects"><AdminProjects /></Tabs.Content>
      <Tabs.Content value="cv"><AdminCv /></Tabs.Content>
      <Tabs.Content value="users"><AdminUsers /></Tabs.Content>
    </Tabs.Root>
    </PageLayout>
  );
}
