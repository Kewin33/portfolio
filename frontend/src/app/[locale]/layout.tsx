import {NextIntlClientProvider} from 'next-intl';
import {getMessages} from 'next-intl/server';
import {routing} from '@/i18n/routing';
import {notFound} from 'next/navigation';
import { GeistMono } from 'geist/font/mono';
import { GeistSans } from 'geist/font/sans';
import './globals.css';
import Footer from '@/components/core/navigation/Footer';
import ChatWidget from '@/components/chat/ChatWidget';
import TopBar from '@/components/core/navigation/TopBar';

export default async function LocaleLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  const availableLocales = routing.locales as readonly string[];

  if (typeof locale !== 'string' || !availableLocales.includes(locale)) {
    notFound();
  }

  const typedLocale = locale as (typeof routing.locales)[number];
 
  const messages = await getMessages({locale: typedLocale});
  const siteTitle = 'Alexander Chen — Portfolio';
  const siteDescription = 'Portfolio of Alexander Chen';
 
  return (
    <html lang={typedLocale} className={`${GeistSans.variable} ${GeistMono.variable}`} suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        {/* Before the first paint, so dark mode never flashes white. */}
        <script dangerouslySetInnerHTML={{__html: "try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}"}} />
        <title>{siteTitle}</title>
        <meta name="description" content={siteDescription} />
        <link rel="icon" href="/favicon.png" />
      </head>
      <body className="bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 flex min-h-screen">
        <NextIntlClientProvider messages={messages} locale={locale}>
          <main className="flex-1 w-full relative min-h-screen flex flex-col overflow-y-auto">
            <TopBar />
            <div className="flex-1">{children}</div>
            <Footer />
          </main>
          <ChatWidget />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
