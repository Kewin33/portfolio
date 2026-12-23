"use client";

import { createContext, useContext, useMemo } from 'react';
import { useUser } from '@/hooks/auth/useUser';
import { buildNav, visibleNav, type NavNode } from '@/lib/navigation';

const ProjectNodes = createContext<NavNode[]>([]);

export function SiteProvider({ projects, children }: { projects: NavNode[]; children: React.ReactNode }) {
  return <ProjectNodes.Provider value={projects}>{children}</ProjectNodes.Provider>;
}

/** The site map as this visitor may see it. */
export function useNav() {
  const projects = useContext(ProjectNodes);
  const { user } = useUser();
  const role = user?.role ?? null;
  return useMemo(() => ({ nav: visibleNav(buildNav(projects), role), role }), [projects, role]);
}
