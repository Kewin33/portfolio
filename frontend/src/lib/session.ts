"use client";

import { useSyncExternalStore } from 'react';

export type SessionUser = { email?: string; name?: string; role?: string };
type State = { user: SessionUser | null; loading: boolean };

/** Public by design: these values only name the project. Access is limited by the allowed domains. */
const FIREBASE = {
  apiKey: 'AIzaSyAFbQqcWhR7lfMoXOTVctgJCDpycz97DG8',
  authDomain: 'alexander-chen-portfolio.firebaseapp.com',
  projectId: 'alexander-chen-portfolio',
  appId: '1:427808196769:web:5290444d31807393ba48e0',
};

/** "password" shows the admin password form instead, for local work without Firebase. */
export const GOOGLE_LOGIN = process.env.NEXT_PUBLIC_LOGIN !== 'password';
const API = process.env.NEXT_PUBLIC_BACKEND_URL ?? '';
const REFRESH = 10 * 60 * 1000;

const SERVER: State = { user: null, loading: true };
let state: State = SERVER;
let started = false;
const listeners = new Set<() => void>();

function set(next: State) {
  state = next;
  listeners.forEach((l) => l());
}

/** Loaded only for people who sign in, visitors never download it. */
async function firebase() {
  const [{ getApps, initializeApp }, auth] = await Promise.all([import('firebase/app'), import('firebase/auth')]);
  const app = getApps()[0] ?? initializeApp(FIREBASE);
  return { ...auth, instance: auth.getAuth(app) };
}

async function loadUser() {
  const token = localStorage.getItem('token');
  if (!token) return set({ user: null, loading: false });
  try {
    const res = await fetch(`${API}/api/auth/me`, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' });
    if (res.status === 401) {
      localStorage.removeItem('token');
      return set({ user: null, loading: false });
    }
    if (!res.ok) throw new Error(String(res.status));
    set({ user: await res.json(), loading: false });
  } catch {
    // The server may be waking up. Keep the login and show the visitor's view.
    set({ user: null, loading: false });
  }
}

/** Google's tokens last an hour. The fresh one goes where the modules read it, too. */
async function refreshToken() {
  const { instance } = await firebase();
  await instance.authStateReady();
  if (instance.currentUser) localStorage.setItem('token', await instance.currentUser.getIdToken());
  else localStorage.removeItem('token');
}

function start() {
  if (started) return;
  started = true;
  const google = GOOGLE_LOGIN && localStorage.getItem('login') === 'google';
  if (GOOGLE_LOGIN && !google) localStorage.removeItem('token'); // left over from the old login
  void (google ? refreshToken().catch(() => {}) : Promise.resolve()).then(loadUser);
  if (google) window.setInterval(() => void refreshToken().catch(() => {}), REFRESH);
  // Signing in or out in another tab.
  window.addEventListener('storage', (e) => { if (e.key === 'token') void loadUser(); });
}

export async function signInWithGoogle() {
  const { instance, GoogleAuthProvider, signInWithPopup } = await firebase();
  const { user } = await signInWithPopup(instance, new GoogleAuthProvider());
  localStorage.setItem('login', 'google');
  localStorage.setItem('token', await user.getIdToken());
  await loadUser();
}

export async function signInWithToken(token: string) {
  localStorage.setItem('token', token);
  await loadUser();
}

export async function signOut() {
  const google = localStorage.getItem('login') === 'google';
  localStorage.removeItem('token');
  localStorage.removeItem('login');
  set({ user: null, loading: false });
  if (google) {
    const { instance, signOut: leave } = await firebase();
    await leave(instance);
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  start();
  return () => { listeners.delete(listener); };
}

export function useSession(): State {
  return useSyncExternalStore(subscribe, () => state, () => SERVER);
}
