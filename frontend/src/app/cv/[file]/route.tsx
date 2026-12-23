import { renderToBuffer } from '@react-pdf/renderer';
import { getTranslations } from 'next-intl/server';
import CvDocument from '@/components/cv/CvDocument';
import { getCv, type Locale } from '@/lib/content';
import { CV_FILES, cvSections } from '@/lib/cv';
import { SITE_URL } from '@/lib/metadata';

export const revalidate = 3600;
export const dynamicParams = false;
export const generateStaticParams = () => Object.values(CV_FILES).map((file) => ({ file }));

/** The CV as a PDF, always made from the same data as the page. */
export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const locale: Locale = file === CV_FILES.de ? 'de' : 'en';
  const t = await getTranslations({ locale, namespace: 'CV' });
  const { events } = await getCv();
  const sections = cvSections(events, locale, t('since'))
    .map((s) => ({ title: t(`sections.${s.key}`), entries: s.entries.filter((e) => e.key) }))
    .filter((s) => s.entries.length > 0);
  const pdf = await renderToBuffer(
    <CvDocument
      title={`Alexander Chen, ${t('title')}`}
      profile={t('profile')}
      sections={sections}
      extras={[[t('skillsTitle'), t('skills')], [t('languagesTitle'), t('languages')]]}
      site={`${SITE_URL}/${locale}`}
    />
  );
  return new Response(new Uint8Array(pdf), { headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': `inline; filename="${file}"` } });
}
