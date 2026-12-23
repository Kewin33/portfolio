"use client";

import { useLocale } from 'next-intl';
import { useNav } from '@/components/core/SiteContext';
import { flatten } from '@/lib/navigation';
import type { PieceType } from '@/lib/board';
import { hasAccess } from '@/lib/access';
import BoardNav from './BoardNav';

/** A board for pages of the site map: names and explanations come from there. */
export default function HubBoard({ places, list }: { places: Record<string, [PieceType, string]>; list?: boolean }) {
  const locale = useLocale() as 'de' | 'en';
  const { nav, role } = useNav();
  const nodes = new Map(flatten(nav).map((n) => [n.href, n]));
  const stops = Object.entries(places).flatMap(([href, [piece, square]]) => {
    const node = nodes.get(href);
    if (!node) return [];
    // Helpers should find their page before they have signed in.
    const locked = !hasAccess(role, node.access);
    return [{ href: locked ? '/login' : href, locked, piece, square, label: node.label[locale], hint: node.hint[locale] }];
  });
  return <BoardNav stops={stops} list={list} />;
}
