"use client";

import { Tabs } from 'radix-ui';
import { useTranslations } from 'next-intl';
import SectionHeader from '@/components/content/SectionHeader';
import AdminProjects from './AdminProjects';
import AdminUsers from './AdminUsers';

const tabClass =
  'min-h-11 rounded-lg bg-slate-100 px-4 text-slate-700 transition-colors hover:bg-slate-200 data-[state=active]:bg-blue-600 data-[state=active]:text-white dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 dark:data-[state=active]:bg-blue-600';

export default function AdminShell() {
  const t = useTranslations('Admin');

  return (
    <Tabs.Root defaultValue="projects" className="mx-auto w-full max-w-5xl px-4 py-8 md:px-8">
      <SectionHeader title="Admin" compact />
      <Tabs.List aria-label="Admin" className="mb-6 flex flex-wrap gap-2">
        <Tabs.Trigger value="projects" className={tabClass}>{t('tabs.projects')}</Tabs.Trigger>
        <Tabs.Trigger value="users" className={tabClass}>{t('tabs.users')}</Tabs.Trigger>
      </Tabs.List>
      <Tabs.Content value="projects"><AdminProjects /></Tabs.Content>
      <Tabs.Content value="users"><AdminUsers /></Tabs.Content>
    </Tabs.Root>
  );
}
