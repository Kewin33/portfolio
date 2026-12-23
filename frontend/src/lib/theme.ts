import { useSyncExternalStore } from 'react';

const isDark = () => document.documentElement.classList.contains('dark');

export function toggleTheme() {
  const dark = !isDark();
  document.documentElement.classList.toggle('dark', dark);
  // Embedded modules listen for this change.
  localStorage.setItem('theme', dark ? 'dark' : 'light');
}

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ['class'] });
  return () => observer.disconnect();
}

export const useDark = () => useSyncExternalStore(subscribe, isDark, () => false);
