import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import AuthGuard from '@/components/core/auth/AuthGuard';
import PageLayout from '@/components/core/layout/PageLayout';
import ModuleGate from '@/components/embed/ModuleGate';
import type { Locale } from '@/lib/content';
import { pageMetadata } from '@/lib/metadata';
import { buildNav, flatten } from '@/lib/navigation';
import { MODULES } from '@/modules';
import { moduleForPath } from '@/modules/types';

type Props = { params: Promise<{ locale: Locale; tool: string[] }> };

/** Known in advance, so these pages do not depend on the backend being awake. */
export const generateStaticParams = () =>
  flatten(buildNav([]))
    .filter((n) => (n.soon && !n.group) || moduleForPath(MODULES, n.href))
    .map((n) => ({ tool: n.href.slice(1).split('/') }));

const pathOf = async (params: Props['params']) => `/${(await params).tool.join('/')}`;

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => pageMetadata((await params).locale, await pathOf(params));

/** Everything without a page of its own: embedded tools and areas that are planned but still empty. */
export default async function ToolPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const path = await pathOf(params);
  const tool = moduleForPath(MODULES, path);
  if (tool) return <ModuleGate module={tool} />;
  const planned = flatten(buildNav([])).find((n) => n.href === path && n.soon);
  if (!planned) notFound();
  return <AuthGuard requiredRole="admin"><PageLayout title={planned.label[locale]} subtitle={planned.hint[locale]}>{null}</PageLayout></AuthGuard>;
}
