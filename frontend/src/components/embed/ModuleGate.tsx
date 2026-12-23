"use client";

import { useLocale } from 'next-intl';
import AuthGuard from '@/components/core/auth/AuthGuard';
import type { ModuleDef } from '@/modules/types';
import ModuleFrame from './ModuleFrame';

/** Checks the role before a module is loaded at all. */
export default function ModuleGate({ module }: { module: ModuleDef }) {
  const locale = useLocale() as 'de' | 'en';
  const access = module.status === 'draft' ? 'admin' : module.access;
  const frame = <ModuleFrame app={module.app} title={module.title[locale]} />;
  return access === 'public' ? frame : <AuthGuard requiredRole={access}>{frame}</AuthGuard>;
}
