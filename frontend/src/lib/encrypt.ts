import { useSyncExternalStore } from 'react';

const GLYPHS = 'ΔΞΨΩЖЯ∂∑≠¤§0123456789abcdef#%&';
const DURATION = 900;

/** The changed text nodes with what they said before. */
const texts = new Map<Text, { plain: string; cipher: string; shown: string }>();
const listeners = new Set<() => void>();
let encrypted = false;
let frame = 0;

const scramble = (text: string) => text.replace(/\S/g, () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)]);

function collect() {
  const main = document.querySelector('main');
  if (!main) return;
  const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT, {
    acceptNode: (node) => (node.nodeValue?.trim() && !node.parentElement?.closest('script, style, textarea, [data-plain]') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT),
  });
  texts.clear();
  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    const plain = node.data;
    texts.set(node, { plain, cipher: scramble(plain), shown: plain });
  }
}

/** Lets a wave run through every text, from plain to cipher or back. */
function animate(toCipher: boolean) {
  cancelAnimationFrame(frame);
  const started = performance.now();
  const duration = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : DURATION;
  const step = (now: number) => {
    const progress = duration ? Math.min(1, (now - started) / duration) : 1;
    for (const [node, text] of texts) {
      // React changed this text in the meantime, so it is no longer ours.
      if (node.data !== text.shown) {
        texts.delete(node);
        continue;
      }
      const cut = Math.round(text.plain.length * progress);
      const [head, tail] = toCipher ? [text.cipher, text.plain] : [text.plain, text.cipher];
      node.data = text.shown = head.slice(0, cut) + tail.slice(cut);
    }
    if (progress < 1) frame = requestAnimationFrame(step);
    else if (!toCipher) texts.clear();
  };
  frame = requestAnimationFrame(step);
}

/** Shows the page the way a server would see it, or turns it back. Nothing is really encrypted. */
export function togglePage() {
  encrypted = !encrypted;
  if (encrypted) collect();
  listeners.forEach((l) => l());
  animate(encrypted);
}

/** A new page arrives in plain text. */
export function forgetPage() {
  if (!encrypted) return;
  cancelAnimationFrame(frame);
  for (const [node, text] of texts) if (node.data === text.shown) node.data = text.plain;
  texts.clear();
  encrypted = false;
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};
export const useEncrypted = () => useSyncExternalStore(subscribe, () => encrypted, () => false);
