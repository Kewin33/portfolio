"use client";

import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useEncrypted } from '@/lib/encrypt';

/** Types one role after the other. */
export default function TypedRoles({ roles }: { roles: string[] }) {
  const still = useReducedMotion();
  const paused = useEncrypted();
  const [{ role, length, erasing }, setState] = useState({ role: 0, length: roles[0].length, erasing: true });
  const word = roles[role];

  useEffect(() => {
    if (still || paused) return;
    const full = length === word.length;
    const timer = setTimeout(() => {
      if (erasing && length === 0) setState({ role: (role + 1) % roles.length, length: 1, erasing: false });
      else if (!erasing && full) setState({ role, length, erasing: true });
      else setState({ role, length: length + (erasing ? -1 : 1), erasing });
    }, erasing ? (full ? 1600 : 45) : 90);
    return () => clearTimeout(timer);
  }, [erasing, length, paused, role, roles.length, still, word]);

  return (
    <>
      {/* Screen readers get the whole list instead of single letters. */}
      <span className="sr-only">{roles.join(', ')}</span>
      <span aria-hidden className="text-blue-700 dark:text-blue-300">{still ? roles[0] : word.slice(0, length)}<span className="animate-pulse">|</span></span>
    </>
  );
}
