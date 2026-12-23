'use client';

import { DropdownMenu } from 'radix-ui';
import { Languages, LogIn, LogOut, Moon, Settings, Sun, User } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Link, usePathname, useRouter } from '@/i18n/routing';
import { Hint } from '@/components/ui/Hint';
import { useUser } from '@/hooks/auth/useUser';
import { hasAccess } from '@/lib/access';
import { signOut } from '@/lib/session';
import { toggleTheme, useDark } from '@/lib/theme';

const ITEM = 'flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-3 text-sm outline-none data-[highlighted]:bg-blue-50 data-[highlighted]:text-blue-700 dark:data-[highlighted]:bg-blue-900/40 dark:data-[highlighted]:text-blue-200';

/** Colours, language and login. Icons in the header, words in the menu on phones. */
export default function AccountControls({ words = false }: { words?: boolean }) {
  const t = useTranslations('AccountControls');
  const { user, loading } = useUser();
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const dark = useDark();
  const name = user?.name || user?.email?.split('@')[0] || t('userFallback');

  const button = words
    ? 'inline-flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors hover:bg-slate-100 dark:hover:bg-slate-800'
    : 'inline-flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-full px-2 text-sm font-medium transition-colors hover:bg-slate-100 dark:hover:bg-slate-800';
  const wrap = (label: string, control: React.ReactElement) => (words ? control : <Hint label={label}>{control}</Hint>);
  const theme = t(dark ? 'toLight' : 'toDark');
  const logout = () => {
    void signOut();
    router.push('/');
  };

  return (
    <div className={words ? 'grid gap-1' : 'flex items-center'}>
      {wrap(theme, (
        <button type="button" onClick={toggleTheme} aria-label={theme} className={button}>
          {dark ? <Sun size={20} /> : <Moon size={20} />}
          {words && theme}
        </button>
      ))}
      {wrap(t('switchLanguage'), (
        <button type="button" onClick={() => router.replace(pathname, { locale: locale === 'en' ? 'de' : 'en' })} aria-label={t('switchLanguage')} className={button}>
          <Languages size={20} />
          {words ? t('switchLanguage') : locale === 'en' ? 'DE' : 'EN'}
        </button>
      ))}
      {loading ? (
        <span aria-hidden className="m-1 h-9 w-9 animate-pulse rounded-full bg-slate-200 dark:bg-slate-700" />
      ) : !user ? (
        <Link href="/login" className={button}>
          <LogIn size={20} />
          {t('login')}
        </Link>
      ) : (
        <DropdownMenu.Root>
          <DropdownMenu.Trigger aria-label={t('account', { name })} className={button}>
            <User size={20} />
            {words && name}
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content align="end" sideOffset={6} className="ui-pop z-[60] min-w-52 rounded-xl border border-slate-200 bg-white p-1.5 text-slate-900 shadow-xl dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
              <DropdownMenu.Label className="px-3 py-2 text-sm">
                <span className="block font-semibold">{name}</span>
                <span className="text-slate-600 dark:text-slate-300">{t(`roles.${user.role ?? 'pending'}`)}</span>
              </DropdownMenu.Label>
              {hasAccess(user.role, 'admin') && (
                <DropdownMenu.Item asChild className={ITEM}>
                  <Link href="/admin"><Settings size={18} />{t('admin')}</Link>
                </DropdownMenu.Item>
              )}
              <DropdownMenu.Item onSelect={logout} className={ITEM}><LogOut size={18} />{t('logout')}</DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      )}
    </div>
  );
}
