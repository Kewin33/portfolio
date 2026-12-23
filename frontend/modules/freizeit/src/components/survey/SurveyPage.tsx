"use client";

import AuthGuard from '@/components/core/auth/AuthGuard';
import PageLayout from '@/components/core/layout/PageLayout';
import SurveyQuickNav from './SurveyQuickNav';

/** Frame shared by all survey pages. */
export default function SurveyPage({ title, subtitle, access, children }: {
  title: string;
  subtitle: string;
  access: 'helper' | 'admin';
  children: React.ReactNode;
}) {
  return (
    <AuthGuard requiredRole={access}>
      <PageLayout title={title} subtitle={subtitle}>
        <SurveyQuickNav />
        {children}
      </PageLayout>
    </AuthGuard>
  );
}
