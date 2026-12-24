/** Single keys, the first letter of what they open. They sleep while somebody types. */
export const HOTKEYS = [
  { key: 'l', id: '/cv', de: 'Lebenslauf', en: 'CV', enKey: 'c' },
  { key: 'p', id: '/projects', de: 'Projekte', en: 'Projects' },
  { key: 's', id: '/play', de: 'Spielwiese', en: 'Playground' },
  { key: 'h', id: '/home', de: 'Home, das 3D-Brett', en: 'Home, the 3D board' },
  { key: 'u', id: '/', de: 'Über mich', en: 'About me', enKey: 'a' },
  { key: 'k', id: 'chat', de: 'Mit Kiwin reden', en: 'Talk to Kiwin' },
  { key: 't', id: 'terminal', de: 'Terminal', en: 'Terminal' },
  { key: 'o', id: 'explorer', de: 'Ordner mit allen Seiten', en: 'Overview of all pages' },
  { key: '/', id: 'palette', de: 'Suchen', en: 'Search' },
  { key: 'd', id: 'theme', de: 'Dunkel oder hell', en: 'Dark or light' },
  { key: 'e', id: 'language', de: 'Englisch oder Deutsch', en: 'English or German' },
  { key: 'x', id: 'encrypt', de: 'Seite verschlüsseln', en: 'Encrypt the page' },
  { key: '?', id: 'hotkeys', de: 'Diese Übersicht', en: 'This overview' },
] as { key: string; enKey?: string; id: string; de: string; en: string }[];

export const HOTKEYS_OFF = 'hotkeys-off';

export const keyFor = (id: string, locale: 'de' | 'en') => {
  const found = HOTKEYS.find((h) => h.id === id);
  return found && ((locale === 'en' && found.enKey) || found.key).toUpperCase();
};
