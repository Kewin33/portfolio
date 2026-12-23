import type { ModuleDef } from './types';

/** Tools: small apps of their own that the core only embeds. */
export const TOOLS: ModuleDef[] = [
  {
    slug: 'schach', kind: 'module', app: 'schach', paths: ['/chess/analysis', '/chess/puzzles'],
    title: { de: 'Schach', en: 'Chess' },
    summary: { de: 'Analysebrett mit Stockfish und meine Puzzles.', en: 'Analysis board with Stockfish and my puzzles.' },
    access: 'public', status: 'live',
  },
  {
    slug: 'umfrage', kind: 'module', app: 'freizeit', paths: ['/chess/kjem/umfrage'],
    title: { de: 'Umfrage', en: 'Survey' },
    summary: { de: 'Fragebögen der Schachfreizeit eingeben und auswerten.', en: 'Enter and analyse chess camp surveys.' },
    access: 'helper', status: 'live',
  },
  {
    slug: 'bingo', kind: 'module', app: 'freizeit', paths: ['/chess/kjem/bingo-generator'],
    title: { de: 'Bingo-Generator', en: 'Bingo generator' },
    summary: { de: 'Kennenlern-Bingo als PDF.', en: 'Get-to-know bingo cards as a PDF.' },
    access: 'public', status: 'live',
  },
  {
    slug: 'slideshow', kind: 'module', app: 'slideshow', paths: ['/chess/kjem/slideshowmaker'],
    title: { de: 'Slideshow-Maker', en: 'Slideshow maker' },
    summary: { de: 'Macht aus einem Fotoordner einen Film.', en: 'Turns a photo folder into a film.' },
    access: 'helper', status: 'draft',
  },
];

/** Projects shown under /projects. A new project is one entry here. */
export const PROJECTS: ModuleDef[] = [
  {
    slug: 'llm-mit-fhe', kind: 'module', app: 'fhe', paths: ['/projects/llm-mit-fhe'],
    title: { de: 'LLM mit FHE', en: 'LLMs on encrypted data' },
    summary: {
      de: 'Ein Sprachmodell antwortet, ohne dass der Server die Frage lesen kann.',
      en: 'A language model answers while the server cannot read the question.',
    },
    access: 'public', status: 'live',
  },
  {
    slug: 'sidequest', kind: 'link',
    title: { de: 'Sidequest', en: 'Sidequest' },
    summary: {
      de: 'Eine Karte für spontane Unternehmungen in München, gewonnen aus kurzen Videos und geprüft auf Qualität.',
      en: 'A map of spontaneous things to do in Munich, mined from short videos and checked for quality.',
    },
    access: 'public', status: 'live',
  },
  {
    slug: 'imdl', kind: 'link',
    title: { de: 'IMDL-Roboter', en: 'IMDL robot' },
    summary: {
      de: 'Uni-Projekt im Team: Ein mobiler Roboter auf Basis von iRobot Create 3 und NVIDIA Jetson, gesteuert mit ROS 2.',
      en: 'University team project: a mobile robot built on iRobot Create 3 and NVIDIA Jetson, driven by ROS 2.',
    },
    access: 'public', status: 'draft',
  },
  {
    slug: 'ultimate-tic-tac-toe', kind: 'embed', url: 'https://uttt-lovat.vercel.app/',
    title: { de: 'Ultimate TicTacToe', en: 'Ultimate Tic-Tac-Toe' },
    summary: {
      de: 'Spiel gegen einen Agenten, der mit Reinforcement Learning und Baumsuche gelernt hat.',
      en: 'Play against an agent trained with reinforcement learning and tree search.',
    },
    access: 'public', status: 'live',
  },
];

export const MODULES = [...TOOLS, ...PROJECTS];
