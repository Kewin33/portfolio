import AdminShell from '@/components/admin/AdminShell';
import AuthGuard from '@/components/core/auth/AuthGuard';

export const metadata = { title: 'Admin' };

export default function Page() {
  return (
    <AuthGuard adminOnly>
      <AdminShell />
    </AuthGuard>
  );
}
