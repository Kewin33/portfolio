import { notFound } from 'next/navigation';
import ModuleGate from '@/components/embed/ModuleGate';
import { TOOLS } from '@/modules';
import { moduleForPath } from '@/modules/types';

/** Every page of an embedded tool. Pages of the core take precedence. */
export default async function ToolPage({ params }: { params: Promise<{ tool: string[] }> }) {
  const tool = moduleForPath(TOOLS, `/${(await params).tool.join('/')}`);
  if (!tool) notFound();
  return <ModuleGate module={tool} />;
}
