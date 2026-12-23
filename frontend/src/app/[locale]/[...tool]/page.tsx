import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import ModuleGate from '@/components/embed/ModuleGate';
import type { Locale } from '@/lib/content';
import { pageMetadata } from '@/lib/metadata';
import { MODULES } from '@/modules';
import { moduleForPath } from '@/modules/types';

type Props = { params: Promise<{ locale: Locale; tool: string[] }> };

const pathOf = async (params: Props['params']) => `/${(await params).tool.join('/')}`;

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => pageMetadata((await params).locale, await pathOf(params));

/** Every page of an embedded tool. Pages of the core take precedence. */
export default async function ToolPage({ params }: Props) {
  setRequestLocale((await params).locale);
  const tool = moduleForPath(MODULES, await pathOf(params));
  if (!tool) notFound();
  return <ModuleGate module={tool} />;
}
