"use client";

import { useEffect } from 'react';
import { useTranslations } from 'next-intl';
import CommandPalette from './CommandPalette';
import Hotkeys from './Hotkeys';
import EncryptBar from './EncryptBar';
import Knights from './Knights';
import SeasonDecoration from './SeasonDecoration';
import Terminal from './Terminal';

export default function Extras() {
  const t = useTranslations('Terminal');
  useEffect(() => {
    // For people who open the developer tools first.
    console.info(`%c♞ Alexander Chen%c\n${t('console')}`, 'font-size:20px;font-weight:bold;color:#2563eb', '');
  }, [t]);
  return (
    <>
      <CommandPalette />
      <Terminal />
      <Hotkeys />
      <EncryptBar />
      <Knights />
      <SeasonDecoration />
    </>
  );
}
