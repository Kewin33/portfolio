/** Lets distant parts of the page open each other without passing props through the layout. */
type Signals = { palette: undefined; terminal: undefined; explorer: undefined; hotkeys: undefined; chat: string | undefined; knights: undefined };

export function send<K extends keyof Signals>(name: K, ...[detail]: undefined extends Signals[K] ? [Signals[K]?] : [Signals[K]]) {
  window.dispatchEvent(new CustomEvent(`site:${name}`, { detail }));
}

export function listen<K extends keyof Signals>(name: K, handler: (detail: Signals[K]) => void) {
  const on = (e: Event) => handler((e as CustomEvent<Signals[K]>).detail);
  window.addEventListener(`site:${name}`, on);
  return () => window.removeEventListener(`site:${name}`, on);
}
