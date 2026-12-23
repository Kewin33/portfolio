import { notFound } from 'next/navigation';
import ModuleGate from '@/components/embed/ModuleGate';
import ProjectStory from '@/components/projects/ProjectStory';
import { PROJECTS } from '@/modules';

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = PROJECTS.find((p) => p.slug === slug);
  if (!project) notFound();
  return project.kind === 'link' ? <ProjectStory slug={slug} /> : <ModuleGate module={project} />;
}
