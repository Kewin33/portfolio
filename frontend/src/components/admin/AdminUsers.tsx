"use client";

import { useCallback, useEffect, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Trash2 } from 'lucide-react';
import { Choice } from '@/components/ui/Choice';
import { api } from '@/lib/api';

type Role = 'pending' | 'helper' | 'friend' | 'admin';
type User = { id: string; email: string; name: string; role: Role; lastLoginAt: string | null };
type Notice = { text: string; error?: boolean; undo?: () => void };

const ROLES: Role[] = ['pending', 'helper', 'friend', 'admin'];
const field = 'min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100';

export default function AdminUsers() {
  const t = useTranslations('Admin.users');
  const locale = useLocale();
  const [users, setUsers] = useState<User[] | null>(null);
  const [filter, setFilter] = useState<Role | 'all'>('all');
  const [query, setQuery] = useState('');
  const [invite, setInvite] = useState<{ email: string; role: Role }>({ email: '', role: 'friend' });
  const [notice, setNotice] = useState<Notice | null>(null);

  const roles = ROLES.map((value) => ({ value, label: t(`roles.${value}`) }));
  const fail = (err: unknown) => setNotice({ text: t('failed', { error: err instanceof Error ? err.message : String(err) }), error: true });

  const load = useCallback(() => api<{ users: User[] }>('/api/users/list').then((d) => setUsers(d.users)), []);
  useEffect(() => {
    load().catch((err: Error) => {
      setUsers([]);
      setNotice({ text: err.message, error: true });
    });
  }, [load]);

  async function changeRole(user: User, role: Role, canUndo = true) {
    const show = (r: Role) => setUsers((list) => list?.map((u) => (u.id === user.id ? { ...u, role: r } : u)) ?? null);
    show(role);
    try {
      await api(`/api/users/${user.id}`, { method: 'PATCH', body: { role } });
      setNotice({
        text: t('changed', { name: user.name || user.email, role: t(`roles.${role}`) }),
        undo: canUndo ? () => void changeRole({ ...user, role }, user.role, false) : undefined,
      });
    } catch (err) {
      show(user.role);
      fail(err);
    }
  }

  async function sendInvite(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api('/api/users/invite', { method: 'POST', body: invite });
      setNotice({ text: t('invited', { name: invite.email }) });
      setInvite({ email: '', role: invite.role });
      await load();
    } catch (err) {
      fail(err);
    }
  }

  async function remove(user: User) {
    if (!window.confirm(t('confirmDelete', { email: user.email }))) return;
    try {
      await api(`/api/users/${user.id}`, { method: 'DELETE' });
      setUsers((list) => list?.filter((u) => u.id !== user.id) ?? null);
      setNotice({ text: t('removed', { name: user.email }) });
    } catch (err) {
      fail(err);
    }
  }

  const q = query.trim().toLowerCase();
  const shown = users?.filter((u) => (filter === 'all' || u.role === filter) && `${u.name} ${u.email}`.toLowerCase().includes(q));

  return (
    <div className="space-y-8">
      <form onSubmit={sendInvite} className="flex flex-wrap items-end gap-3">
        <label className="flex min-w-60 flex-1 flex-col gap-1 text-sm font-medium">
          {t('inviteLabel')}
          <input type="email" required value={invite.email} onChange={(e) => setInvite({ ...invite, email: e.target.value })} placeholder="name@gmail.com" className={field} />
        </label>
        <Choice label={t('role')} value={invite.role} onChange={(role) => setInvite({ ...invite, role })} options={roles} />
        <button type="submit" className="min-h-11 rounded-lg bg-blue-600 px-5 font-medium text-white transition-colors hover:bg-blue-700">{t('invite')}</button>
      </form>

      <div className="flex flex-wrap gap-3">
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} aria-label={t('search')} placeholder={t('search')} className={`${field} min-w-60 flex-1`} />
        <Choice label={t('filter')} value={filter} onChange={setFilter} options={[{ value: 'all' as const, label: t('all') }, ...roles]} />
      </div>

      <div role="status" className="min-h-11">
        {notice && (
          <p className={`flex flex-wrap items-center gap-3 rounded-lg px-4 py-1 ${notice.error ? 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200' : 'bg-blue-50 text-blue-800 dark:bg-blue-950 dark:text-blue-200'}`}>
            <span className="py-2">{notice.text}</span>
            {notice.undo && <button type="button" onClick={notice.undo} className="min-h-11 px-2 font-semibold underline underline-offset-4">{t('undo')}</button>}
          </p>
        )}
      </div>

      {shown === undefined ? (
        <p className="text-slate-600 dark:text-slate-300">{t('loading')}</p>
      ) : shown.length === 0 ? (
        <p className="text-slate-600 dark:text-slate-300">{t('none')}</p>
      ) : (
        <ul className="divide-y divide-slate-200 border-y border-slate-200 dark:divide-slate-800 dark:border-slate-800">
          {shown.map((user) => (
            <li key={user.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
              <div className="min-w-0 flex-1 basis-60">
                <p className="truncate font-semibold">{user.name || user.email}</p>
                <p className="truncate text-sm text-slate-600 dark:text-slate-300">
                  {user.name ? `${user.email} · ` : ''}
                  {user.lastLoginAt ? t('lastLogin', { date: new Date(user.lastLoginAt).toLocaleDateString(locale) }) : t('neverLoggedIn')}
                </p>
              </div>
              <Choice label={t('roleOf', { name: user.name || user.email })} value={user.role} onChange={(role) => void changeRole(user, role)} options={roles} />
              <button type="button" onClick={() => void remove(user)} aria-label={t('remove', { name: user.name || user.email })} className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-red-100 hover:text-red-700 dark:text-slate-300 dark:hover:bg-red-950 dark:hover:text-red-200">
                <Trash2 size={18} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
