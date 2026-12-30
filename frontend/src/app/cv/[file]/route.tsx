import { renderToBuffer } from '@react-pdf/renderer';
import CvDocument from '@/components/cv/CvDocument';
import type { Locale } from '@/lib/content';
import { CV_FILES } from '@/lib/cv';
import { cvSheet } from '@/lib/cvSheet';

export const revalidate = 3600;
export const dynamicParams = false;
export const generateStaticParams = () => Object.values(CV_FILES).map((file) => ({ file }));

/** The CV as a PDF, always made from the same data as the page. */
export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const locale: Locale = file === CV_FILES.de ? 'de' : 'en';
  const pdf = await renderToBuffer(<CvDocument sheet={await cvSheet(locale)} locale={locale} />);
  return new Response(new Uint8Array(pdf), { headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': `inline; filename="${file}"` } });
}
