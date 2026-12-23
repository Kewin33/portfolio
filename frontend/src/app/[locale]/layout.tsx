import type { Metadata } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { GeistMono } from 'geist/font/mono';
import { GeistSans } from 'geist/font/sans';
import { routing } from '@/i18n/routing';
import ChatWidget from '@/components/chat/ChatWidget';
import Footer from '@/components/core/navigation/Footer';
import { SiteProvider } from '@/components/core/SiteContext';
import TopBar from '@/components/core/navigation/TopBar';
import Extras from '@/components/extras/Extras';
import type { Locale } from '@/lib/content';
import { projectNodes, SITE_URL } from '@/lib/metadata';
import './globals.css';

type Props = { params: Promise<{ locale: string }> };

// Before the first paint, so dark mode never flashes white.
const THEME = "try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}";

export const generateStaticParams = () => routing.locales.map((locale) => ({ locale }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: 'Meta' });
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: t('title'), template: '%s · Alexander Chen' },
    description: t('description'),
    alternates: { canonical: `/${locale}`, languages: { de: '/de', en: '/en' } },
    openGraph: { siteName: 'Alexander Chen', type: 'website', locale, title: t('title'), description: t('description') },
    twitter: { card: 'summary_large_image' },
    icons: '/favicon.png',
  };
}

export default async function LocaleLayout({ children, params }: Props & { children: React.ReactNode }) {
  const { locale } = await params;
  if (!(routing.locales as readonly string[]).includes(locale)) notFound();
  setRequestLocale(locale as Locale);
  const t = await getTranslations('Navigation');

  return (
    <html lang={locale} className={`${GeistSans.variable} ${GeistMono.variable} scroll-smooth`} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME }} />
        {/* Without JavaScript nothing would ever slide in. */}
        <noscript><style>{'[data-reveal]{opacity:1!important;transform:none!important}'}</style></noscript>
      </head>
      <body className="bg-slate-50 text-slate-900 dark:bg-slate-900 dark:text-slate-100">
        <NextIntlClientProvider messages={await getMessages()} locale={locale as Locale}>
          <SiteProvider projects={await projectNodes()}>
            <a href="#content" className="sr-only z-50 rounded-lg bg-blue-700 px-4 py-3 text-white focus:not-sr-only focus:fixed focus:left-3 focus:top-3">{t('skip')}</a>
            <div className="flex min-h-dvh flex-col">
              <TopBar />
              <main id="content" tabIndex={-1} className="flex-1 outline-none">{children}</main>
              <Footer />
            </div>
            <ChatWidget />
            <Extras />
          </SiteProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
