import { ImageResponse } from 'next/og';
import { getTranslations } from 'next-intl/server';
import type { Locale } from '@/lib/content';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = 'Alexander Chen';

/** Picture that messengers and networks show next to a shared link. */
export default async function OpenGraphImage({ params }: { params: Promise<{ locale: Locale }> }) {
  const t = await getTranslations({ locale: (await params).locale, namespace: 'Meta' });
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: 'linear-gradient(135deg, #042f2e, #0f172a 55%, #134e4a)', color: 'white' }}>
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', width: 760, padding: '0 72px' }}>
          <div style={{ fontSize: 84, fontWeight: 800 }}>Alexander Chen.</div>
          <div style={{ fontSize: 36, lineHeight: 1.4, marginTop: 28, color: '#99f6e4' }}>{t('image')}</div>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', width: 440, height: 440, margin: 'auto 0' }}>
          {Array.from({ length: 16 }, (_, i) => (
            <div key={i} style={{ width: 110, height: 110, background: (Math.floor(i / 4) + i) % 2 ? '#115e59' : '#cbd5e1' }} />
          ))}
        </div>
      </div>
    ),
    size
  );
}
