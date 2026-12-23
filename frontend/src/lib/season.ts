import { useSyncExternalStore } from 'react';

export type Season = 'christmas' | 'newYear' | null;

/** By the visitor's own calendar: 24 and 25 December, 31 December and 1 January. */
export function seasonOn(date: Date): Season {
  const day = `${date.getMonth() + 1}-${date.getDate()}`;
  if (day === '12-24' || day === '12-25') return 'christmas';
  if (day === '12-31' || day === '1-1') return 'newYear';
  return null;
}

/** ?deko=christmas or ?deko=newYear shows the decoration on any day. */
function current(): Season {
  const wish = new URLSearchParams(window.location.search).get('deko');
  return wish === 'christmas' || wish === 'newYear' ? wish : seasonOn(new Date());
}

export const useSeason = () => useSyncExternalStore(() => () => {}, current, () => null);
