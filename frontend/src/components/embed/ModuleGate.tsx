"use client";

import AuthGuard from '@/components/core/auth/AuthGuard';
import type { ModuleDef } from '@/modules/types';
import ModuleFrame from './ModuleFrame';

/** Checks the role before a module is loaded at all. */
export default function ModuleGate({ module }: { module: Exclude<ModuleDef, { kind: 'link' }> }) {
  const access = module.status === 'draft' ? 'admin' : module.access;
  if (access === 'public') return <ModuleFrame module={module} />;
  return (
    <AuthGuard requiredRole={access}>
      <ModuleFrame module={module} />
    </AuthGuard>
  );
}
