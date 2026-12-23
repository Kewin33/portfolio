export type ChatMessage = { role: 'user' | 'assistant'; content: string };
export type Source = { href: string; title: string; kind: string };

type Event =
  | { type: 'sources'; items: Source[] }
  | { type: 'text'; text: string }
  | { type: 'done' }
  | { type: 'nothing' }
  | { type: 'unavailable' };

export class TooManyQuestions extends Error {}

/** Asks the assistant and reports each part of the answer as it arrives. */
export async function ask(question: string, history: ChatMessage[], locale: string, onEvent: (event: Event) => void, signal: AbortSignal) {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL ?? ''}/api/ai/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question, history: history.slice(-6).map((m) => ({ ...m, content: m.content.slice(0, 2000) })), locale }),
    signal,
  });
  if (res.status === 429) throw new TooManyQuestions();
  if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);

  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return;
    buffer += value;
    const parts = buffer.split('\n\n');
    buffer = parts.pop() ?? '';
    for (const part of parts) if (part.startsWith('data: ')) onEvent(JSON.parse(part.slice(6)) as Event);
  }
}
