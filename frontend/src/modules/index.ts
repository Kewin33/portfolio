import type { ModuleDef } from './types';

/** Every own app that the core embeds. A new one needs a folder in frontend/modules and one entry here. */
export const MODULES: ModuleDef[] = [
  { app: 'schach', title: { de: 'Schach', en: 'Chess' }, paths: ['/chess/analysis', '/chess/puzzles'], access: 'public', status: 'live' },
  { app: 'freizeit', title: { de: 'Bingo-Karten', en: 'Bingo cards' }, paths: ['/chess/kjem/bingo-generator'], access: 'public', status: 'live' },
  { app: 'freizeit', title: { de: 'Umfrage', en: 'Survey' }, paths: ['/chess/kjem/umfrage'], access: 'helper', status: 'live' },
  { app: 'slideshow', title: { de: 'Foto-Film', en: 'Photo film' }, paths: ['/chess/kjem/slideshowmaker'], access: 'helper', status: 'draft' },
  { app: 'fhe', title: { de: 'Sprachmodelle auf verschlüsselten Daten', en: 'LLMs on encrypted data' }, paths: ['/projects/llm-mit-fhe'], access: 'public', status: 'live' },
];
