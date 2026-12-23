"use client";

import { useEffect } from 'react';
import { useRouter } from '@/i18n/routing';
import { useUser } from '@/hooks/auth/useUser';
import { hasAccess, type Access } from '@/lib/access';

/** Hides pages without the needed role. The backend is what really protects the data. */
export default function AuthGuard({ children, requiredRole, adminOnly }: {
  children: React.ReactNode;
  requiredRole?: Access;
  adminOnly?: boolean;
}) {
  const router = useRouter();
  const { user, loading } = useUser();
  const allowed = hasAccess(user?.role, adminOnly ? 'admin' : requiredRole ?? 'public');

  useEffect(() => {
    if (!loading && !allowed) router.replace('/login');
  }, [allowed, loading, router]);

  return allowed ? <>{children}</> : null;
}
