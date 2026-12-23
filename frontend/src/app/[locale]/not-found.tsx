import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import PageLayout from '@/components/core/layout/PageLayout';
import Kiwin from '@/components/kiwin/Kiwin';

export default function NotFound() {
  const t = useTranslations('Problems');
  return (
    <PageLayout title={t('missingTitle')} subtitle={t('missingText')}>
      <div className="flex flex-col items-center gap-8">
        <Kiwin mood="lost" className="h-40 w-40" />
        <Link href="/home" className="inline-flex min-h-12 items-center rounded-xl bg-blue-600 px-6 text-lg font-medium text-white transition-colors hover:bg-blue-700">{t('toBoard')}</Link>
      </div>
    </PageLayout>
  );
}
